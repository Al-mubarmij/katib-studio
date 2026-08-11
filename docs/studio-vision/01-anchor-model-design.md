# 01 — The Anchor Model (stable section/block IDs)

Status: DESIGN — resolves the open question in `docs/DEVIATIONS.md` D-024 and
`docs/phase-evidence/DESIGN-workbench-20260731.md` §7. No code changed by this
document. This is the "stable IDs / anchor model" step named in the D-029 Studio
sequencing (right after backup + back-catalogue bootstrap, before the Studio shell).

---

## Owner summary (plain language)

Right now the app has no permanent name for a passage of a script. Every time it
reads a draft it re-slices it into sections on the spot, so a section only exists
for that one read — there is no handle you can pin a note, an alternative take, or
a "cut this" mark to and trust it to still be pointing at the right passage after
you edit. The moment you paste a paragraph higher up, everything below shifts and
any pin that was counting on "the third section" is now pointing at the wrong
place. That single gap is what blocks the whole Studio: rearranging sections, the
cut bin, side-by-side alternatives ("auditions"), per-passage AI, and the entity
"who did we mention" system all need a pin that survives edits.

My recommendation is to give every passage a **permanent, invisible ID that is
stamped once and then carried forward automatically every time you save** — the
same trick Google Docs and Notion use. The passage keeps its ID when you move it,
edit it, or the app re-slices the text around it; it only loses its ID when the
passage itself is genuinely deleted (which is exactly when it should go to the Cut
Floor). Nothing changes about how you write: you still edit plain text, sections
are still worked out from your headings, and the app renders your exact words. The
ID lives beside the text, not inside it. We keep the app's existing "this came from
version 6, line 17" citations exactly as they are — those are historical receipts
and should never move — and add the new living pins on top. This unlocks Arrange,
Cut Floor, Auditions, per-passage AI, asset/direction notes, and the entity Canon,
and it is a one-time, low-risk change: seven episodes get pins in a single backfill,
and every future save keeps them current on its own.

---

## 1. The problem, precisely

`api/deewan_api/engine/sections.py` exposes one pure function, `split_sections(text)`,
that re-derives `[{idx, heading, text, word_count}]` from the current text on every
call. It is deterministic and stores nothing (D-024). Seven read-time features ride
it — pacing, chapters, number-check, reels, quote-cards, cold-read, asset-list (the
docstring's canonical "six" plus number-check) — so the heading heuristic is a single
choke point: change it and all of them re-slice at once.

The only positional coordinate the system has is the **seg_ref**, grammar
`<doc_id>@v<N>#s<NNN>` (built at `read_models/diff.py:86` as
`f"{doc_id}@v{version}#s{idx:03d}"`). It embeds two things that both make it unfit as
a durable pin:

1. **`@v<N>` — the version.** Every save writes a whole new document version
   (`busclient/artifacts.py::submit_artifact`, `POST /api/artifacts`, D-025 explicit
   save, optimistic concurrency, no force-overwrite). So a seg_ref names a passage in
   *one frozen version*; the next save mints v N+1 and the old ref no longer names
   anything live.
2. **`#s<NNN>` — the positional index.** `NNN` is `split_sections`' `idx`. Insert
   anything above a passage and its `idx` shifts, so a pin by index silently
   reattaches to the wrong passage. This is the exact failure §7 flags and the hard
   constraint the design must beat: **a link by positional index dies on the first
   paste.**

The `segments` table (contracts/read-models.json, PK `seg_ref`) and `claim_usages`
are reserved but empty — no projector populates them yet; `diff.py` computes segments
on the fly. `entity_mentions.seg_ref` already commits to the `<doc_id>@v<N>#s<NNN>`
grammar. `wb_suppressions` deliberately keys dismissed AI items by
`content_hash = sha256(ar_norm(text))`, **not** by any ID.

---

## 2. The key insight — two coordinates, not one

The confusion in §7 comes from asking one string to do two opposite jobs. Separate
them and the design falls out:

| | **Provenance coordinate** (keep) | **Anchor** (new) |
|---|---|---|
| Question it answers | "Where did this come from?" | "Where does this passage live *now*?" |
| Example | claim X was drawn from v6, segment 17 | the owner's asset note is pinned to *this* passage |
| Must it move on edit? | **No — it is a historical receipt, frozen forever** | **Yes — it must follow the passage across edits** |
| Grammar | `<doc_id>@v<N>#s<NNN>` (unchanged) | `<doc_id>#b<K>` (new) |
| Bound to | a frozen version + a position in it | a stable identity, decoupled from both version and position |
| Consumers | claim_usages, provenance `measure_ref`, utterances, beats `seg_ref_start/end`, entity_mentions (as detected), annotations | Arrange, Cut Floor, Auditions, per-block AI, asset/direction notes, live entity mentions |

Index-into-a-frozen-version is *correct* for provenance: v6 segment 17 is v6 segment 17
forever, so nothing there needs to survive edits. The new anchor is the only thing that
must survive edits, and it is a different object. **We keep seg_ref exactly as-is and add
anchors on top.**

---

## 3. Recommendation

**A hybrid, two-layer model:**

- **Layer 1 — the version-scoped positional seg_ref `<doc_id>@v<N>#s<NNN>` — unchanged.**
  The immutable provenance/citation coordinate. Every existing consumer keeps working.

- **Layer 2 — an explicitly-assigned, persisted, version-independent stable block ID:
  the *anchor*, grammar `<doc_id>#b<K>`.** `K` is a monotonic per-document counter, never
  reused, zero-padded (`awk-e004-script#b0007`). The anchor is minted once for a block
  and **carried forward on every save** by a server-side re-anchoring step that matches
  the new split against the previous version's blocks. A **content fingerprint**
  (`sha256(normalize_ar(block_text))`, reusing `textnorm.normalize_ar`) is used **only as
  the matcher** that carries IDs forward — never as the identity itself.

Identity is assigned and persisted; the fingerprint is the glue that re-attaches it after
a re-split. This is what durable editors (Google Docs, ProseMirror/Yjs, Notion) do, and it
is the only option that survives insert, delete, reorder, edit, and re-split together.

### 3.1 Why the alternatives lose

- **Character-offset ranges `[start,end)`** — dies on the first paste; it is the
  positional-index failure at finer grain. Rejected outright by the hard constraint.
- **Heading-hash** (§7's "likely answer") — fails three ways: (a) preamble and every
  fallback block have `heading: None` (blank-line-free drafts hit `_fallback_blocks`
  entirely — the docstring's own 1200-word example), so a large share of real passages get
  *no* anchor; (b) duplicate or edited headings collide or move the pin; (c) it welds the
  anchor to the heading heuristic, the one knob that re-slices all seven features at once.
  Rejected.
- **Content-hash / text-fingerprint alone** — survives *moving* (hash is content, not
  position) but **dies the moment you edit the block**, which is the whole point of a
  per-block writing surface; and identical blocks (a repeated refrain) collide. It is a
  good *matcher*, not an identity. This is exactly the role it plays in the hybrid.
- **Explicitly-assigned persisted stable IDs** — the winner, because identity is decoupled
  from *both* position and content, so all four edit kinds preserve it. Its one cost — the
  save path must carry IDs forward — is absorbed by the re-anchoring step in §5, at the same
  single choke point the codebase already favors.

### 3.2 Does this violate D-024? No.

D-024 rejected "a persisted outline maintained beside the text that goes stale the moment
the text is edited." Anchors are not that. `split_sections` remains the *sole* authority on
*where the boundaries are* — boundaries stay a pure function of the text. What we persist is
only a stable *name* stamped on each derived block, and that name is **re-derived-then-re-matched
on every save**, never hand-maintained, so it cannot go stale. D-024's spirit — one source of
truth for section structure (the text), nothing for the owner to keep in sync — is preserved.

---

## 4. Storage & schema (contract additions — design only)

The anchor identity gets its own small table; `segments` finally gets populated (as the
per-version projection) and gains a link to the anchor. `claim_usages` is **not** the home
for anchor identity — it stays a pure claim↔seg_ref join and simply becomes a *consumer*.

```
anchors                       -- durable, version-independent identity (NEW)
  anchor_ref   TEXT PRIMARY KEY   -- <doc_id>#b<K>
  doc_id       TEXT NOT NULL
  created_version    INTEGER NOT NULL      -- version the block first appeared in
  tombstoned_version INTEGER               -- version it disappeared at; NULL while live
  fingerprint  TEXT NOT NULL   -- sha256(normalize_ar(text)) at latest carry-forward
  updated_at   TEXT NOT NULL
  indexes: (doc_id), (fingerprint)

segments                      -- per-version projection (RESERVED table, now populated)
  seg_ref    TEXT PRIMARY KEY   -- <doc_id>@v<N>#s<NNN>   (unchanged grammar)
  doc_id, version, idx, text_ar, kind, origin           (unchanged columns)
  anchor_ref TEXT              -- NEW: FK anchors.anchor_ref; the stable id of this block
  indexes: (doc_id, version, idx), (anchor_ref)         -- add anchor_ref index
```

The join is the whole reconciliation: **a seg_ref is "anchor `b<K>` as it appeared, at
position `NNN`, in version `N`."** Provenance keeps citing the frozen seg_ref; Studio
features attach to the living anchor_ref. "Where is `b<K>` now?" = the `segments` row at the
document's `current_version` whose `anchor_ref = b<K>`. No such row → the anchor is
tombstoned → render the "honest dead end" already used for `annotations.seg_ref = NULL`.

**Consumer columns to add (all nullable, all additive):**

- `entity_mentions.anchor_ref` — keep `seg_ref` as the detection-time receipt; add
  `anchor_ref` so the live Mentions tab and the merge bench's "mentions to re-point"
  blast radius follow edits.
- `floor_items.anchor_ref` — the stable id of the cut block, alongside the existing
  `cut_from_version`/`cut_to_version` pair.
- New table `auditions` (see §6.3) — keyed by `anchor_ref`, **not** `wb_pass_results`.
- New table `block_notes` (asset-list items, directions, per-block owner annotations) —
  `(note_id, doc_id, anchor_ref, kind, body_ar, created_at)`. This is the concrete home
  for the §7 "per-section owner annotations need a stable key" problem.

`wb_suppressions` is **unchanged** and stays keyed by `content_hash` — see §7.

### 4.1 seg_ref / anchor grammar committed

- **seg_ref (Layer 1, unchanged):** `<doc_id>@v<N>#s<NNN>`, `NNN = idx` zero-padded to 3
  (`awk-e004-script@v6#s017`). Version-scoped, positional, immutable. Frozen citation.
- **anchor (Layer 2, new):** `<doc_id>#b<K>`, `K` a monotonic per-doc counter, never reused
  (`awk-e004-script#b0007`). Version-independent. Living pin.
- `parse_ref` (`refs.py`) already splits on `@v`; extend it to also recognize `#b<digits>`
  as kind `anchor`. Register a pattern and either leave it unrouted-but-trace-resolvable
  (like today's `passage`/`entity-mention`/`annotation` fragments) or route it to
  `/library/doc/{doc_id}#b{K}` so an anchor becomes a clickable deep-link. Recommend
  routing it — anchors are the natural linkable target the Studio wants (open owner
  question 4).

All anchor/seg_ref tokens are ASCII (`@ v # s b` + digits + the doc_id slug); no Arabic in
the grammar — see §8.

---

## 5. Re-anchoring: how IDs are carried forward on save

One deterministic function, called inside the artifact-save transaction so anchors and the
new version commit atomically (respecting D-025 optimistic concurrency — no new race):

```
reanchor(doc_id, new_version, new_text, prev_version):
    new_blocks = split_sections(new_text)              # boundaries stay a pure function of text
    prev = segments rows for (doc_id, prev_version)     # each carries anchor_ref
    matches = match(new_blocks, prev)                   # see matcher below
    for each new_block:
        if matched to a prev block:  carry its anchor_ref forward
        else:                        mint a fresh anchor_ref (bump per-doc counter)
        write segments row (seg_ref = doc@vNEW#sIDX, anchor_ref, text, idx)
        update anchors.fingerprint / updated_at
    for each prev anchor with no match in new_blocks:
        set anchors.tombstoned_version = new_version    # -> feeds the Cut Floor (§6.2)
```

**The matcher (order-independent, so reorder preserves identity):**

1. **Exact normalized-content match** — `normalize_ar(new) == normalize_ar(prev)`. Carries
   the id through pure moves and reorders unchanged. Among equal-content candidates (a
   repeated refrain), break ties by nearest original position so the two copies keep distinct,
   stable ids.
2. **Similarity match for edited blocks** — for still-unmatched blocks, an order-aware
   pass (LCS / greedy best-similarity over `normalize_ar` token overlap) above a threshold
   carries the id through in-place edits. This is why a small edit does not orphan the block.
3. **Leftover new blocks** mint fresh anchors; **leftover prev anchors** are tombstoned.

Ambiguity policy: when a block was rewritten heavily enough to be borderline, **favor
continuity** (keep the id) and optionally surface a "re-anchored?" review chip, rather than
silently splitting it into delete+create — losing an attachment silently is the one outcome
§7 forbids. Cost is O(blocks) per save (dozens of blocks) — negligible.

---

## 6. Per-feature adaptation

### 6.1 The seven features riding `sections.py`

None break: `split_sections` keeps its signature and its idx-keyed output, so pacing,
number-check, reels, quote-cards, cold-read, and read-time chapters need **zero** change —
they consume boundaries, which are still a pure function of the text. Only features that
**persist** something against a block change: they store `anchor_ref` instead of `idx`. Add
one thin resolver, `anchor_for(doc_id, version, idx)`, that translates a freshly-split
block's `idx` to its stable `anchor_ref` via the `segments` projection. Only asset-list,
directions, and owner-edited chapter labels call it.

### 6.2 Arrange (reorder) and Cut Floor

- **Arrange** is a save whose block *set* is unchanged but whose *order* changed. Because the
  matcher is content-based and order-independent (§5), every moved block keeps its anchor_ref,
  so auditions/notes ride along automatically. Order-independence of the matcher is precisely
  the requirement that makes reorder safe.
- **Cut Floor** is fed directly by the tombstoned set: an anchor live at v N and absent at
  v N+1 is a cut block. `floor_items` records `anchor_ref` plus the existing
  `cut_from_version`/`cut_to_version` pair (the "cut at v6 → v7" label). Resurfacing re-attaches
  by minting/re-linking an anchor on the target episode. This also realizes D-029 §5 —
  dismissed AI items land in the visible Cut Floor rather than vanishing.

### 6.3 Auditions — its own table, not `wb_pass_results`

`wb_pass_results` is the wrong shape (keyed by `ep + pass_id`, `superseded` flag — it is
AI-pass output, not owner-authored alternatives tied to a passage). Auditions are
human-first alternatives for one block (D-029 §3), and they must survive edits, so they key
on the anchor:

```
auditions
  audition_id  TEXT PRIMARY KEY   -- aud-<hash8>
  anchor_ref   TEXT NOT NULL      -- the block this is an alternative for
  doc_id, ep   TEXT
  text_ar      TEXT NOT NULL      -- the alternative take
  origin       TEXT               -- human | ai  (human first per D-029 §3; ai joins later)
  state        TEXT NOT NULL      -- vocabulary.auditionState (draft|chosen|banked...)
  created_at   TEXT NOT NULL
  indexes: (anchor_ref), (ep)
```

Register `aud-` in `refs.py`.

### 6.4 Entity mentions and asset_list

- **entity_mentions:** keep `seg_ref` as the detection-time receipt (correct as-is: "seen in
  v6 segment 17"); add `anchor_ref` so the live Mentions tab and merge-bench blast radius
  follow edits. This is the prerequisite D-029 §6 names for the entity Canon
  ("stable segment IDs + back-catalogue bootstrap").
- **asset_list:** computed per section at read time today; owner annotations on it get their
  stable key from `block_notes.anchor_ref` (§4). This is the direct answer to the §7 open
  question.

---

## 7. Suppression must stay content-keyed (do not re-key to anchors)

`wb_suppressions` keys dismissed AI items by `content_hash = sha256(ar_norm(text))`,
`PRIMARY KEY (pass_id, ep, content_hash)` — **not** by any ID, by design. Introducing
anchors must **not** re-key suppression to `anchor_ref`; if it did, a dismissed item would
*resurrect* whenever its block was re-split, re-anchored, or the anchor tombstoned. The two
concerns are orthogonal and both must exist:

- **Suppression** answers "did the owner dismiss *this exact text*?" → content-keyed, anchor-independent.
- **Anchoring** answers "where does this block live *now*?" → identity-keyed.

**Consistency requirement:** the anchor fingerprint and the suppression `content_hash` MUST
use the **same** normalization — `textnorm.normalize_ar` (the SQL `ar_norm`). One
normalization in the whole system means a tashkeel/tatweel-only edit neither resurrects a
dismissed item nor breaks an anchor carry-forward, and the two hashes stay auditable against
each other.

---

## 8. Bidi / Arabic safety

- **The anchor id is opaque ASCII** (`<doc_id>#b<K>`) — no Arabic in the grammar, so it is
  URL-safe, encoding-safe, and RTL-safe. seg_ref and anchor tokens (`@ v # s b`, digits) are
  LTR-neutral metadata, never rendered inside an RTL text run.
- **No markers embedded in the body text** — no zero-width or sentinel characters. This
  honors the standing invariant that the reader renders the author's exact characters
  (`textnorm.py`: "Stored text is never rewritten"), and it sidesteps the bidi corruption
  that in-text markers cause in Arabic. Anchors live *beside* the text, in the tables.
- **The fingerprint reuses `textnorm.normalize_ar`** — the exact fold the concordance
  (`read_models/corpus.py`), the LIKE lane, and `wb_suppressions` already use (strip
  tashkeel/tatweel/Quranic marks; fold hamza/alef/taa-marbuta/alef-maqsura; fold
  Arabic-Indic + Eastern digits; casefold). This matches `split_sections`' own
  tatweel/tashkeel-insensitive word counting, so orthographic-only edits do not spuriously
  create or destroy anchors.

---

## 9. Migration

The ~7 filed episodes have saved artifact versions but empty `segments` and no anchors.

- **One-time backfill (recommended), current version only:** for each document, at its
  `current_version`, run `split_sections`, write `segments` rows (with computed seg_refs),
  mint one anchor per block, write `anchors` rows with fingerprint. Idempotent; read-only
  w.r.t. body text. Seven documents — trivial. This runs as part of the D-029
  "backup + bootstrap the back catalogue" step that precedes this one.
- **Historical versions:** do **not** backfill anchors. Provenance cites frozen seg_refs into
  old versions, which do not need anchors; `diff.py` already computes those segments on read.
  (Open question 3 — confirm.)
- **Going forward:** `reanchor` (§5) runs on every `POST /api/artifacts`, so all future
  episodes and every future save get anchors automatically. The backfill is only the initial
  seed for the seven.

---

## 10. Risks

- **Mis-match on heavy rewrite** — a block rewritten past the similarity threshold looks like
  delete+create, orphaning its auditions/notes. Mitigation: favor-continuity policy + optional
  review chip (§5); orphaned attachments render the honest dead-end, never a silent wrong
  reattachment.
- **Duplicate identical blocks** (a refrain) — content match is ambiguous. Mitigation:
  position tiebreak among equal-content candidates; once minted, the assigned ids carry by
  the order-stable match.
- **Heuristic re-tuning re-slices all docs** — safe, because matching is content-based; but a
  heuristic change that legitimately merges/splits blocks will legitimately create/tombstone
  anchors. Detectable and acceptable.
- **Atomicity** — `reanchor` must run inside the artifact-save transaction so anchors and the
  version commit together; no new concurrency race beyond D-025's existing 409 path.
- **Scope of "block"** — see open question 1.

---

## 11. Implementation checklist

1. Add `block_fingerprint(text) = sha256(normalize_ar(text))` reusing `textnorm.normalize_ar`.
2. Contract (`contracts/read-models.json`): add `anchors` table; add `segments.anchor_ref`
   (+ index); add `anchor_ref` to `entity_mentions` and `floor_items`; add `auditions` and
   `block_notes` tables.
3. `refs.py`: extend `parse_ref` to recognize `<doc_id>#b<K>` (kind `anchor`) and `aud-`
   (kind `audition`); decide route for `anchor` (recommend `/library/doc/{doc}#b{K}`).
4. Implement `reanchor(doc_id, new_version, new_text, prev_version)` (§5): split → match
   (exact-normalized, then order-aware similarity, then mint/tombstone) → write
   `segments`/`anchors`; emit the tombstoned set as Cut-Floor candidates.
5. Hook `reanchor` into `busclient/artifacts.py::submit_artifact`, inside the same
   transaction, after the `artifacts` INSERT. Expose the same function for backfill.
6. Backfill script: for the 7 filed docs at `current_version`, seed `segments` + `anchors`.
7. Resolvers: `anchor_for(doc_id, version, idx)`, `current_seg_for_anchor(doc_id, anchor_ref)`.
8. Feature wiring: asset-list/directions persist `anchor_ref` (`block_notes`); Arrange
   submits reordered `body_ar`; Cut Floor reads tombstones; Auditions table; entity_mentions
   live view resolves via `anchor_ref`.
9. Tests: paste-above preserves anchor; reorder preserves anchor; in-place edit preserves
   anchor; delete tombstones → Cut Floor; duplicate-block tiebreak; suppression NOT
   resurrected after re-anchor; tashkeel/tatweel-only edit preserves anchor; provenance
   seg_ref into an old version still resolves unchanged.

---

## 12. Open questions needing the owner

1. **Anchor every block, or only heading-bounded sections?** Recommend **every** block
   (including preamble and `_fallback_blocks` output) so blank-line-free drafts are
   anchorable too. Confirm — it is a scope call.
2. **Re-anchor confidence** — accept the favor-continuity + optional "re-anchored?" review
   chip, or require an explicit owner confirmation when a block is heavily edited?
3. **Historical versions** — confirm anchors are seeded only at `current_version` (provenance
   keeps using frozen seg_refs), not backfilled across all past versions.
4. **Anchor deep-links** — route `<doc_id>#b<K>` to `/library/doc/{doc}#b{K}` now, or keep it
   trace-resolvable-but-unrouted (like today's `passage`/`annotation` fragment chips) until a
   doc reader page exists?
