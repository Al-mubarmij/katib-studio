# Repurposing research — evidence, not authority (2026-08-17)

**Status: evidence, not authority.** This answers the owner's question about how
REPURPOSE documents (a newsletter, an article, a thread — as many as the writer
wants, cut from one project's one Script under D1) should work, with no AI involved.
It does not change `product/CHARTER.md`, `roadmap.md`, `NOW.md`, or
`FEATURE-REGISTER.md`. Nothing named here is authorized to build; the roadmap's
Phase 3 row ("Optional repurposing … + a stale-output guard") stays unbuilt and
unsequenced until the owner decides otherwise. Where a Feature Register row or an
ADR is touched, that still needs its own decision per the working rules.

---

## 1. What creators actually repurpose a long video into (ranked)

Both of the studio's own prior research waves already converged on the same
short list, independently:

1. **Newsletter** — named first and most often. The archived synthesis calls
   Substack the "fastest-growing format found" (2M→5M paid subs in a year,
   ~$450M writer earnings 2025) and lists Newsletter as one of five Tier-A
   "Creator Cluster" formats [`docs/_archive/2026-08-12/studio-vision/market-research/SYNTHESIS-positioning-and-formats.md:9-16,51-56`](../../_archive/2026-08-12/studio-vision/market-research/SYNTHESIS-positioning-and-formats.md). This session's web search corroborates it as the most commonly named target: "Pull the transcript and turn it into a blog post, a newsletter, and a Twitter thread" — [PostQuick, *Repurpose Video Content: Complete Guide for 2026*](https://www.postquick.ai/blog/repurpose-video-content).
2. **Social thread (X/Twitter) and short posts (LinkedIn)** — the second most-named
   target across sources. The Creator Cluster's Tier A list names "Social
   thread / post / caption" explicitly [`SYNTHESIS…:55`](../../_archive/2026-08-12/studio-vision/market-research/SYNTHESIS-positioning-and-formats.md); this session found: "a video could produce a thread, three LinkedIn posts, a newsletter, and an SEO blog post" — [PostQuick, ibid](https://www.postquick.ai/blog/repurpose-video-content); LinkedIn posts repurposed from long-form content see measurably higher engagement — [AutoFaceless, *Content Repurposing Statistics 2026*](https://autofaceless.ai/blog/content-repurposing-statistics-2026).
3. **Article / blog** — named as the "pillar" derivative in creator-ops
   literature; also Tier A in the archived synthesis
   [`SYNTHESIS…:56`](../../_archive/2026-08-12/studio-vision/market-research/SYNTHESIS-positioning-and-formats.md). "From one YouTube video, creators can generate a pillar blog, 3 supporting blogs… " — [AutoFaceless, ibid](https://autofaceless.ai/blog/content-repurposing-statistics-2026).
4. **Community post** (a shorter, platform-native update — Community tab,
   Discord, Patreon) — named alongside newsletter/podcast in this studio's own
   2026-08-17 research as part of the standard "capture, mine, adapt, batch,
   measure" workflow — [`docs/studio/reference/creator-needs-positioning-2026-08-17.md:45,59`](creator-needs-positioning-2026-08-17.md), citing [getaskube, *The Content Repurposing Workflow (2026): Five Stages, Done Right*](https://getaskube.com/blog/content-repurposing-workflow) and [PostQuick, *Content Repurpose Workflow for Social Media (COPE)*](https://www.postquick.ai/blog/content-repurpose-workflow-for-social-media-create-once-post-everywhere) — COPE = **C**reate **O**nce, **P**ublish **E**verywhere, the named industry term for this practice.
5. **Podcast / audio version** — named in the same studio research as a
   repurposing target [`creator-needs-positioning-2026-08-17.md:45,59`](creator-needs-positioning-2026-08-17.md), but it is a recording, not a document the writing studio can produce; out of scope for a *document* repurpose target.
6. **Shorts** — already handled (a marked Short is cut from the Script inside
   the Video-script format itself, `format.short-video`'s `repurposeTargets`
   is empty because Shorts already work the other way — see §4).

**Ranking rationale:** Newsletter > Thread > Article, in that order, is what
both research waves independently name as most common, and it matches what
`packages/packs/src/formats.ts` already half-anticipates: `format.newsletter`
exists today; `LengthUnit` already reserves `'posts'`
[`packages/core/src/types.ts:15-22`](../../../packages/core/src/types.ts) — a unit
that fits nothing but a thread, and is not yet consumed by any declared
Format. That is a design breadcrumb left for exactly this format, unused.

Sources: [PostQuick — Repurpose Video Content 2026](https://www.postquick.ai/blog/repurpose-video-content) · [AutoFaceless — Content Repurposing Statistics 2026](https://autofaceless.ai/blog/content-repurposing-statistics-2026) · [getaskube — The Content Repurposing Workflow](https://getaskube.com/blog/content-repurposing-workflow) · [PostQuick — COPE](https://www.postquick.ai/blog/content-repurpose-workflow-for-social-media-create-once-post-everywhere) · [Storyteq — What is content atomization](https://storyteq.com/blog/what-is-content-atomization-in-scalable-production/) · `docs/_archive/2026-08-12/studio-vision/market-research/SYNTHESIS-positioning-and-formats.md` · `docs/studio/reference/creator-needs-positioning-2026-08-17.md`

---

## 2. How non-AI tools handle a derived document from a source

**Scrivener — Collections, not per-edition duplicates.** The Literature & Latte
support docs describe the mature answer to "I need several editions of the
same manuscript": *not* duplicating every document, but a **Collection** — a
saved set of references to the same underlying documents, "like having more
than one Binder." A compile **group** (a folder or Collection compiled with
"treat as complete manuscript" ticked) can also pull its own front/back matter
subfolder by name, so one project can hold several derived compile targets
without forking the prose — [Literature & Latte, *3.0.3 Change List*](https://www.literatureandlatte.com/downloads/3_0_3.html); [Literature & Latte, *Front and Back Matter*](https://www.literatureandlatte.com/blog/how-to-use-front-and-back-matter-when-you-compile-your-scrivener-projects). This is the precedent already cited for D1/N8's "compile-group idea" in `NOW.md`.

**Ulysses — glued sheets, and duplicate-as-explicit-fork.** Ulysses lets a
writer select multiple sheets and "Glue" them so they behave as one sheet in
the editor while remaining independently addressable files; duplicating a
sheet is a separate, explicit, one-time copy action, not a live link — [Ulysses Help, *Sheets & Groups*](https://help.ulysses.app/567894-sheets-groups); [Zapier, *How to Split, Combine, and Publish Your Writing in Ulysses*](https://zapier.com/blog/ulysses-markdown-writing-guide/). Ulysses' snapshot system historically used the same duplicate-sheet mechanic for version history — a fork, never a live pointer.

**Notion — synced blocks vs. templates are two different, non-confusable
things.** A synced block is a live, bidirectional mirror: edit one instance
and every instance updates — [Notion Help, *Synced blocks*](https://www.notion.com/help/synced-blocks). A template or an ordinary duplicate is a one-time copy with **no** ongoing relationship to its source. Notion draws a hard line between these two and never blends them — relevant because the studio's own law (ADR 0006's "no invisible entry," and the existing quote-card discoverability rule) argues for the same clarity: a derived document must never look "live-linked" if it is actually a static copy the writer now owns.

**Descript — one source, several independent compositions.** Descript lets a
writer "create multiple compositions using the same underlying synchronized
recordings — for instance, one composition for a complete interview and
another for a highlight reel" — [Descript Help, *Create a sequence*](https://help.descript.com/hc/en-us/articles/10256429702413-Create-a-sequence); [Descript Help, *Sequence overview*](https://help.descript.com/hc/en-us/articles/10256430454925-Sequence-overview). The source recording is shared and read-only from each composition's point of view; each composition is a fully independent, separately editable document. This is the closest real-tool precedent to "one Script, several independent Repurpose documents that all point back at it."

**The stale-output guard's real precedent family.** The roadmap's own phrase
("a derived piece flags stale when the source changes, so it can't quietly
misrepresent it") already has working non-AI precedent, in three families:

- **Linked-object staleness (the strongest, most familiar precedent).**
  Google Docs/Slides objects pasted from Sheets carry an explicit **Update**
  button: "If any of the source data has been modified, you'll see an
  'Update all' button… one click is all it takes to refresh every linked
  element" — [Google Workspace Updates, *Update all linked content with one click*](https://workspaceupdates.googleblog.com/2019/05/bulk-update-docs-slides.html); [Google Docs Help, *Link a chart, table, or slides*](https://support.google.com/docs/answer/7009814). This is exactly the shape the roadmap names: the derived object stays a static copy by default (never silently rewritten), and a visible flag with a manual accept-the-update action is the entire mechanism. No AI; no auto-merge.
- **Translation-memory fuzzy-match/outdated flags.** Professional
  localization tools mark a translated string's match quality against its
  source and flag it when the source string has since changed, without ever
  auto-retranslating it — this studio's own idea atlas already names the same
  shape as a design pattern (not yet built): "A source/context delta marks
  exact dependent translation units and outputs stale; it never overwrites or
  auto-retranslates them" — [`docs/studio/STUDIO-IDEA-ATLAS.md:1092`](../STUDIO-IDEA-ATLAS.md) (`LEX-035`); see also `TRUST-022 Adaptation Drift Witness` ([`STUDIO-IDEA-ATLAS.md:913`](../STUDIO-IDEA-ATLAS.md)) and `CORE-007 Transformation contract` / `CORE-008 Material Loss Ledger` ([`STUDIO-IDEA-ATLAS.md:295-296`](../STUDIO-IDEA-ATLAS.md)) — all candidate/evidence entries, not build authority, but a real naming precedent for "derivative declares its source, and staleness is shown, never silently resolved."
- **Docs-as-code single-sourcing (the family DITA belongs to).** DITA's
  `conref`/`conkeyref` mechanism is *live* transclusion (option d, below) —
  the reused fragment auto-updates everywhere it's referenced, with no
  staleness state at all, because there is nothing to go stale — [Stilo, *How are conref and conkeyref attributes defined in DITA?*](https://www.stilo.com/dita-xml-faqs/how-are-conref-and-conkeyref-attributes-defined-in-dita/); [OASIS, *Content inclusion (conref)*](https://docs.oasis-open.org/dita/v1.1/OS/archspec/conref.html). This is useful evidence for what transclusion actually buys (freshness for free) and costs (the reused fragment is never independently editable — wrong for a newsletter the writer needs to rewrite in its own voice).
- **This product already has a working, adjacent precedent of its own.**
  ADR 0020's `MaterialPassageLink` already carries an `attached`/`detached`
  state per endpoint: "Manual reattachment is restricted to the original
  owner… Detached exact links appear in Findings as 'Source links'; this is
  repair visibility, not a quality verdict" — [`docs/studio/decisions/0020-exact-material-passage-links.md:12,15`](../decisions/0020-exact-material-passage-links.md). This is the exact vocabulary and posture ("visibility, not a verdict") the stale-output guard should reuse, extended from *within-document* passage links to *cross-document* provenance.

Sources: [Literature & Latte — 3.0.3 Change List](https://www.literatureandlatte.com/downloads/3_0_3.html) · [Literature & Latte — Front and Back Matter](https://www.literatureandlatte.com/blog/how-to-use-front-and-back-matter-when-you-compile-your-scrivener-projects) · [Ulysses Help — Sheets & Groups](https://help.ulysses.app/567894-sheets-groups) · [Zapier — Ulysses guide](https://zapier.com/blog/ulysses-markdown-writing-guide/) · [Notion Help — Synced blocks](https://www.notion.com/help/synced-blocks) · [Descript Help — Create a sequence](https://help.descript.com/hc/en-us/articles/10256429702413-Create-a-sequence) · [Descript Help — Sequence overview](https://help.descript.com/hc/en-us/articles/10256430454925-Sequence-overview) · [Google Workspace Updates — bulk update linked content](https://workspaceupdates.googleblog.com/2019/05/bulk-update-docs-slides.html) · [Google Docs Help — link a chart/table/slides](https://support.google.com/docs/answer/7009814) · [Stilo — conref/conkeyref](https://www.stilo.com/dita-xml-faqs/how-are-conref-and-conkeyref-attributes-defined-in-dita/) · `docs/studio/decisions/0020-exact-material-passage-links.md` · `docs/studio/STUDIO-IDEA-ATLAS.md`

---

## 3. The mechanism, no AI allowed — evaluating (a)/(b)/(c)/(d)

First, what already exists in the product today (verified in code, not just
docs): **File ▸ Add document already exists** and creates a **blank** document
of a chosen Format inside the open project — `apps/studio/src/app/commands.ts:184-190`
builds one command per Format (`ctx.formats.map(...)`, `menu: ['File', 'Add
document']`), wired in `apps/studio/src/app/AppShell.tsx:120-123` to
`studio.createDocument(formatId, activeProject.id)`. Today it offers a Format
picker only (Video script / Short / Newsletter) — no repurpose option, no
seeding, no source link. That is **option (a)**, already shipped as
plumbing, with none of the other three layered on.

- **(a) Blank document of the target Format.** *Already exists.* Real-tool
  precedent: this is just "File ▸ New," the default in every writing tool.
  Cheapest, but it throws away the entire point of "repurposed FROM the
  script" — the writer starts from nothing and the product records no
  relationship to the Script at all. Fails the owner's framing ("repurpose,"
  not "also write a newsletter").
- **(b) Seeded start — the script's sections copied in as a starting draft.**
  Real-tool precedent: Scrivener/Ulysses duplicate-then-diverge (§2) — a
  one-time copy, immediately independent, no ongoing link. This matches how
  creators actually work ("pull the transcript and turn it into a blog post…"
  — [PostQuick](https://www.postquick.ai/blog/repurpose-video-content)) and respects
  the product's law that a card/passage has "three honest states (script's
  words / source's exact words / writer-edited)" (D6) — a copied-in seed
  starts in the writer's own document, editable immediately, no confusion
  about live-ness. **Its gap:** once copied, the connection back to the
  Script is invisible — nothing shows the newsletter came from this Script,
  and the stale-output guard has nothing to attach to unless the copy event
  itself is recorded as a lineage fact (a timestamped "derived from Script
  vX" stamp, not a live link).
- **(c) Seeded start as MATERIALS — the script becomes linked source material
  beside a blank target document, reusing the Material + link machinery.**
  This is the design the ADR 0020 vocabulary (`MaterialPassageLink`,
  attached/detached, "repair visibility, not a quality verdict") was already
  built to say, and it is the option that gives the stale-output guard a home
  for free — but it is **not mechanically ready today**: `MaterialItem`s live
  on `doc.materials`, a field on one Document (`packages/core/src/document.ts:107-113,404`),
  and ADR 0020 explicitly lists "cross-document/project-shared exact links"
  as **out of scope** (`docs/studio/decisions/0020-exact-material-passage-links.md`,
  Consequences). Under D1, the Script and its Newsletter are siblings in the
  *same project* but *different documents* — so today, the Newsletter
  document cannot even see the Script's Materials, let alone link into the
  Script's own prose. Adopting (c) means extending ADR 0020's family to a
  new, project-scoped kind of link (Document→Document, not just
  Material→Section) — real work, not a free reuse.
- **(d) Transclusion — live embeds.** Real-tool precedent: DITA `conref`
  (§2), Notion synced blocks. Rejected outright: it violates "a quote card's
  displayed text… the writer chooses per card" (D6) and "no second outline
  object" — a transcluded newsletter is not a document the writer owns and
  rewrites, it is a view, and the product's non-modal, direct-manipulation
  law (ADR 0003) wants one editable page, not a live mirror that fights the
  writer's own edits. It also makes the stale-output guard meaningless — a
  live transclusion is definitionally never stale, so the guard the roadmap
  asked for would have nothing to protect against.

**Recommendation: (b) now, evolving toward (c) as its own later ADR.**
Ship the honest, smallest version first: **File ▸ Add document ▸ Repurpose
from this Script…** reads the Format's `repurposeTargets` (already declared
data, currently dead — see §5), creates a new document of the target Format,
seeds it from the Script's sections (title/body copied in, matched to the
target Format's `structureTemplate` where roles correspond, dropped into
extra text where they don't), and stamps the new document with a single
recorded lineage fact: *derived from Script, at version X, on date Y* — the
same kind of fact ADR 0021's packet engine already computes (a source
stamp) for Hand off. That stamp is all the stale-output guard needs: compare
the Script's current version to the stamped version, and show a plain,
labeled state ("Script has changed since this was made" / "up to date") —
never a score, never an auto-rewrite, exactly ADR 0004's law. This is
Descript's shape (§2): one source, several independent, separately-editable
derived documents, each aware of — but never controlled by — the source.
(c)'s deeper Material-link integration is real, valuable, later work (its own
ADR, its own cross-document link type) — not required to ship the first,
honest version of repurposing.

---

## 4. Formats — what the evidence justifies as pack data now

`packages/packs/src/formats.ts` today declares exactly three Formats:
`format.long-video` (label "Video script"), `format.short-video` (label
"Short"), and `format.newsletter` (label "Newsletter") — confirmed by direct
read of the file. `format.long-video.repurposeTargets` already names
`['format.short-video', 'format.newsletter']`
[`packages/packs/src/formats.ts:51`](../../../packages/packs/src/formats.ts); the other
two Formats declare empty `repurposeTargets` arrays. No `format.thread` or
`format.article` id exists anywhere in `packages/` or `apps/` (confirmed by
grep) — Newsletter is the only Tier-A repurpose target that is already pack
data.

| Format | Exists today? | Length unit + convention, cited |
|---|---|---|
| **Newsletter** | Yes — `format.newsletter`, roles `subject`/`dek`/`section`/`ps`, `lengthUnit: 'read-min'`, `tempoWpm: 240` [`formats.ts:80-98`](../../../packages/packs/src/formats.ts) | Subject line: mobile clients show "between 30 and 40 characters" — [One.com, *Write good subject lines for newsletters*](https://www.one.com/en-gb/email/subject-lines-for-newsletters/). Preheader complements the subject and is a distinct field, matching the Format's separate `dek` role — same source. Body kept in short paragraphs, not dense blocks — [Substack writer guidance, *The Best Substack Formatting Tips*](https://letters.byburk.net/p/the-best-substack-formatting-tips). |
| **Thread** (X/social) | No — not yet pack data. Justified: Tier-A in the archived synthesis; `LengthUnit` already reserves `'posts'` [`packages/core/src/types.ts:15-22`](../../../packages/core/src/types.ts), unused by any Format today — the exact unit a thread needs (count of posts, not words or minutes). | Structural convention: a hook post, then one clear point per post, then a closing post; explicit position numbering (e.g. "3/9") "helps people understand where they are… and how much is left" — [Neal Schaffer, *The Best Ways to Create Engaging Twitter Threads*](https://nealschaffer.com/twitter-threads/); [XAgently, *How to Write X/Twitter Threads That Go Viral*](https://xagently.com/en/blog/how-to-write-x-threads). Per-post character budget: X's post limit is 280 characters for standard accounts; "the sweet spot is 5–10 tweets — longer threads see significant reader drop-off" — [Teract, *X Thread Best Practices 2026*](https://www.teract.ai/resources/twitter-thread-writing-2026). A `format.thread` `structureTemplate` of `hook (max 1) / point (repeatable) / cta (max 1)` mirrors `format.short-video`'s existing `cold-open/turn/cta` shape almost exactly — same pattern, different medium. |
| **Article / blog** | No — not yet pack data. Justified: Tier-A in the archived synthesis; named as the "pillar" repurposing target in this session's research (§1). | Headline + dek (subhead) as two distinct roles — "A dek… expands on the main points the headline addresses" — [MasterClass, *How to Write a Subheading*](https://www.masterclass.com/articles/how-to-write-a-dek); heading hierarchy H1→H2→H3 for sections — [HubSpot, *The Anatomy of a Perfect Blog Post*](https://blog.hubspot.com/marketing/anatomy-perfect-blog-post). Typical length in 2026 guidance: "usually between 1,500 and 2,500 words, with the sweet spot around 2,450" — [SEOWind, *How to write catchy blog headings*](https://seowind.io/blog-headings/) (aggregating current blog-length guidance). `lengthUnit: 'words'` (already a declared `LengthUnit`) fits directly; roles would mirror Newsletter's shape (`headline/dek/section/...`) closely enough that Article could reasonably start as a Newsletter variant rather than a wholly new template. |

Each new Format needs its own `structureTemplate`, `lengthUnit`, and
`repurposeTargets` entry added to `format.long-video`'s list — pure pack
data, no engine change, matching ADR 0002's law that formats and packs stay
data, not code.

---

## 5. The gap, and the potential

**What already exists (verified in code):**
- `File ▸ Add document` — a real command, one row per Format, creates a
  **blank** document in the open project (`apps/studio/src/app/commands.ts:184-190`,
  `AppShell.tsx:120-123`).
- `Format.repurposeTargets` — declared, documented ("the optional repurpose
  action reads these," `packages/core/src/types.ts:87`, per ADR 0007) —
  **but read by nothing in the current product.** Every occurrence outside
  test fixtures (which just set it to `[]`) is dead data.
- `MaterialPassageLink` (ADR 0020) — a real, working attached/detached
  passage-link mechanism with the right vocabulary for a staleness guard,
  but scoped to **one document**; cross-document links are explicitly out of
  scope in the same ADR.
- A version-compare engine (`FR-U177`, shipped) and a Hand-off source stamp
  (ADR 0021) — both already do the *mechanical* half of "has this changed
  since," per this studio's own research: "the same version-compare
  substrate used for `FR-U177` could be pointed at 'state at last Hand off
  vs. now'" [`creator-needs-positioning-2026-08-17.md:60`](creator-needs-positioning-2026-08-17.md).

**What is actually missing:**
1. **No document-to-document lineage concept at all.** Nothing today records
   "this document was derived from that one." `Add document` cannot seed
   from another document, only from a blank `structureTemplate`.
2. **No stale-output guard anywhere in current product code.** A repo-wide
   grep for "stale" turns up only code comments about UI re-render freshness
   and test-description text — zero real data-model staleness fields in
   `packages/` or `apps/studio/src`. (Notably, the studio's own pre-monorepo
   prototype, `app/src/features/tableread/...`, *did* wire `repurposeTargets`
   into a real "Ship Sheet" UI with an `isStale` check — direct proof the
   idea was built once before and then not carried forward into the current
   architecture; worth knowing as prior art, not worth reviving as-is.)
3. **Two of three justified target Formats don't exist as pack data**
   (Thread, Article — §4).
4. **No `File ▸ Add document ▸ Repurpose from…` entry point** — the menu only
   offers blank documents today.

**The potential.** Both of the studio's own 2026 research waves — the
archived 2026-08-12 synthesis and this session's 2026-08-17 creator-needs
research, run independently, months apart, by different prompts — converge
on the identical verdict: *narrative-aware, format-correct repurposing from
one source is unclaimed territory.* "Narrative-aware repurposing does not
exist… One source → many format-correct creative outputs is unclaimed" —
[`SYNTHESIS-positioning-and-formats.md:26`](../../_archive/2026-08-12/studio-vision/market-research/SYNTHESIS-positioning-and-formats.md). "Repurposing… described as the standard,
expected practice rather than a stretch goal… strongly validated externally"
— [`creator-needs-positioning-2026-08-17.md:45,59`](creator-needs-positioning-2026-08-17.md).
Both sources also independently name the same boundary: the *deterministic
assembly* half (seed a target document from tagged sections, quote cards,
and sources already marked in the Script) is buildable with **zero AI** —
"quote cards and Shorts-marked sections are already tagged data; a newsletter
composed from the script's sections + quote cards + sources is a
deterministic assembly, same shape as Packaging's derived chapters. Full
cross-platform rewriting would need AI and should stay out"
[`creator-needs-positioning-2026-08-17.md:128`](creator-needs-positioning-2026-08-17.md). That is the
whole opportunity in one sentence: this product can be the only tool that
turns one script into several format-correct starting drafts *without*
generating a word of new prose — competing directly against the AI
repurposing-tool crop (Tugan, PostQuick, and similar) on a promise they
structurally cannot make (nothing they touched was AI-written).

---

## Smallest conventional design

- **Mechanism: (b), seeded start, now — evolving toward (c) later.** Copy the
  Script's sections into a new document of the chosen target Format (roles
  matched where they correspond, per §3), stamp it with a one-time recorded
  lineage fact (source document id + version at copy time — the same kind
  of stamp ADR 0021's Hand-off packet already computes), and stop. Precedent:
  Scrivener/Ulysses duplicate-then-diverge (§2), Descript's "several
  compositions from one source" (§2). Reusing the Material+link machinery
  (option c) is real, valuable, later work — it needs its own ADR to lift
  ADR 0020's link model from within-document to cross-document, which is
  explicitly out of scope today.
- **Format list: Newsletter (exists) + Thread + Article/blog**, all Tier-A in
  both research waves (§1, §4); `LengthUnit: 'posts'` already reserved in
  the type system for Thread and currently unused by any Format — a
  breadcrumb waiting to be spent.
- **Stale-output guard shape:** exactly Google Docs' linked-object pattern
  (§2) — a plain, labeled state ("Script has changed since this was made" /
  "up to date"), computed by comparing the lineage stamp's recorded version
  to the Script's current version, using the version-compare engine that
  already ships (`FR-U177`). Never a score, never a percentage, never an
  auto-merge or auto-rewrite — ADR 0004's law untouched. The vocabulary is
  already sitting in ADR 0020: "repair visibility, not a quality verdict."
- **What stays out, entirely:** AI rewriting/adaptation of any kind — no
  "rewrite this for LinkedIn voice," no auto-summarize, no auto-thread-split.
  The seed copies the writer's own words verbatim into the new document; the
  writer rewrites by hand from there, exactly as they would copying their
  own script into a blank newsletter today. Live transclusion (option d) also
  stays out — it produces a view, not a document the writer owns, and makes
  the requested stale-output guard meaningless by construction. Cross-project
  repurposing (a follow-up video, a whole different series) stays out too —
  D1 already settled that a new video is a new project, not a repurpose
  target.
