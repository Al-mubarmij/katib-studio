# Derived-content sync models — how real systems keep a copy related to its source

**Provenance:** the model that wrote this entry was not recorded — it predates the provenance rule (ADR 0159, 2026-09-03).

**Index summary (moved from INDEX.md on 2026-09-03):** a DISCOVERY pass on the owner's "it's just a blank newsletter with the script copied to it... we need those two things linked somehow... maybe my idea is too tight, think of 20 things." Reads the studio's own mechanism first (`derivedDocument.ts`/ADR 0038: a one-time seeded copy, role-matched by section, stamped with the source's version at copy time; `derivedSourceState()` says `source-missing`/`unchanged`/`saved-since` and never updates automatically) and ADR 0020's own in-house `MaterialPassageLink` (exact, independently-attaching/detaching anchors, "repair visibility, not a quality verdict," explicitly out of scope cross-document). Surveys **23 real source→derived models** across code (git cherry-pick's `-x` provenance note, git submodules' pinned-and-never-auto-updating pointer), live transclusion (Confluence Excerpt/Include, Notion synced blocks, WordPress Synced Patterns' explicit irreversible "Detach", Obsidian's read-only-at-the-embed-site transclusion, DITA conref), live pointers resolved at use time (Contentful External References, Word/Excel OLE Paste-Link-vs-Embed, Google Sheets IMPORTRANGE, Airtable lookup/rollup), field-grain live references inside static prose (Zotero's Word-plugin citation fields — explicit Refresh, irreversible Unlink), automatic propagation WITH per-element local-edit protection (**Figma's main-component→instance override model, the finest-grained mechanism found**; Adobe InCopy↔InDesign's tracked-accept/reject linked-story workflow), never-fork single-sourcing (MadCap Flare snippets/conditional text — outputs are VIEWS, not owned documents, the most architecturally different option), and two off-axis models set aside with reasons (Mailchimp's recompute-at-send-time; NLE media relink as a file-pointer analogue to ADR 0020). **The load-bearing negative result:** every real tool shipping fully-automatic live sync (Confluence/Notion/Obsidian/DITA) achieves it by giving up independent local editing at the destination — nobody combines "updates automatically" with "and you can still rewrite it in your own voice" — independent, converging evidence for what ADR 0038 already concluded from this studio's own laws. Two fit picks flagged for the owner's decision (not decided here, full reasoning and a landscape table in [`../reference/build-wave-grounding-2026-08-27.md`](../reference/build-wave-grounding-2026-08-27.md) §G11): **(1)** section-grain opt-in "Pull latest from Script," gated by an automatic per-section touched/untouched flag (Figma's override model applied to the studio's own already-computed role-matched sections); **(2)** lifting `MaterialPassageLink` cross-document for exact facts/quotes (ADR 0038 §3(c)'s own named-but-deferred option, now with Zotero/NLE-relink precedent). Checked 2026-08-27.

A DISCOVERY pass (2026-08-27) on the owner's own question: *"it now just copies the
whole script into them when you create a newsletter or the other documents, but how does
it relate to the script... if it's just a blank newsletter that has the script copied to
it then it's as good as a google doc, we need those two things linked somehow... maybe my
idea is not good or too tight, then we should think of 20 things."* This entry is the
landscape pass: every real source→derived relationship model found, named tool by tool,
with what changes when the source changes, what grain the link lives at, how local edits
in the derived copy are protected from being clobbered, and the honest cost. The
synthesis (which 2–3 fit this studio) is a **recommendation, not a decision** — see
`../reference/build-wave-grounding-2026-08-27.md` §G11 for the fit table and the
flagged owner decision.

## What the studio already has (read before searching, so nothing here repeats it)

- **`packages/core/src/derivedDocument.ts`** (ADR 0038) — the current, only mechanism.
  `File ▸ New from Script` copies the source's sections into a new document ONCE, at
  creation: matched by `SectionSlot.role` where the two Formats agree, otherwise dropped
  into the target's one repeatable slot, in the source's own order. A `DerivedAncestry`
  stamp records the source document's id/title and its newest SAVED version at copy
  time (id, label, date) — never a live pointer. `derivedSourceState()` is a pure
  function comparing that stamp to the source's current version history and returns one
  of three plain states — `source-missing` / `unchanged` / `saved-since` — with an
  honest vocabulary choice: it says **"saved"**, never "out of date" or a percentage,
  because a save is the only real, checkable fact the studio has; it has never diffed a
  word of the two documents and refuses to imply that it has. There is **no automatic
  update, no merge, no re-seed** — the writer decides what, if anything, to carry over,
  by hand, exactly like the docstring's own opening line: "copy the script's own words
  into a new document of the target Format, stamp where they came from, and stop."
- **ADR 0038 §3** already evaluated four mechanisms — (a) blank document, (b) seeded
  copy [chosen], (c) the script as linked Material beside a blank target, (d) live
  transclusion [refused] — citing `../reference/repurposing-research-2026-08-17.md`.
  (c) was named explicitly as **"real, valuable, later" and never built** — it needs its
  own ADR lifting ADR 0020's link model from within-document to cross-document. That is
  the one option this pass finds the most independent, converging real-world evidence
  for (see §7 and the Figma/Zotero/InCopy entries below) — named here so this pass adds
  evidence to a door ADR 0038 already left open, rather than reopening a closed one.
- **`docs/studio/decisions/0020-exact-material-passage-links.md`** — the studio's OWN
  native, already-shipped precedent for "a link that survives independent editing on
  both ends": a `MaterialPassageLink` anchors two exact quote ranges (one in a Material,
  one in the manuscript), each independently `attached`/`detached`, re-anchoring
  conservatively and detaching (never guessing) on ambiguity. Its own vocabulary —
  **"repair visibility, not a quality verdict"** — is the exact posture ADR 0038 reused
  for the stale-output guard. Scoped to ONE document today; cross-document is explicitly
  out of scope in the same ADR ("cross-document/project-shared exact links" — Consequences).
- **`seeded-section-templates-and-roles.md`** (corpus) — confirms the ONLY behavioral
  consumer of a section's `role` today is this same repurpose slot-matching, and that
  removal is lossless (an unmatched role's words fall to the body slot). This matters
  for §7 below: the studio already has a real, working, role-based correspondence
  between a source section and a target section — the exact seam a section-grain sync
  model would key off.
- **`transcripts-captions-and-translation.md`** (corpus) — already surveyed translation
  memory/CAT-tool fuzzy-match "outdated" flags (a source-changed marker that never
  auto-retranslates) as the nearest localization-industry precedent to the stale-output
  guard; not re-run here, cited directly.

## The landscape — 23 real models, one tool at a time

Grouped by family. For each: what changes when the source changes, the grain the link
lives at, how a local edit in the derived copy is protected, and the honest cost.

### A. One-time copy + a lineage note (the studio's own family)

**1. This studio, today (ADR 0038).** Change in source: nothing happens automatically;
a passive "saved since" flag appears. Grain: whole document, stamped once. Local-edit
protection: total — nothing ever touches the copy again. Cost: exactly the owner's
complaint — once made, the "relationship" is a read-only fact about a past save, not a
felt connection while writing.

**2. Scrivener duplicate / Collections.** A **duplicate** is an explicit one-time fork
with zero ongoing link (Literature & Latte's own docs). A **Collection** is the
different, non-duplicating answer to "I need another arrangement of the same prose" — a
saved *set of references* to the SAME underlying documents ("like having more than one
Binder"), so editing shared prose through one Collection changes it everywhere, because
there is only ever one copy. Grain: whole document (duplicate) or the whole binder item
(Collection). Cost: a Collection only helps when the derived thing is a re-ordering/
regrouping of the SAME words, not a rewrite in a different voice — wrong shape for
"newsletter voice ≠ script voice." *(Corpus: `repurposing-research-2026-08-17.md` §2,
already cited by ADR 0038 — not re-searched.)*

**3. Ulysses glued sheets / duplicate-as-fork.** Same two-mode split as Scrivener:
"Glue" keeps several sheets addressable as one for READING/compiling without forking;
Duplicate is an explicit, separate, one-time copy. *(Same source as #2.)*

**4. Descript sequences/compositions.** One source recording, several independent,
separately-editable **compositions** cut from it; the source stays shared and
read-only from each composition's point of view. Grain: whole recording, referenced not
copied — compositions cut IN-POINTS/OUT-POINTS, they don't clone the media. Cost: this
works because Descript's "source" (the recording) is never itself rewritten in a
composition's voice — it is genuinely read-only raw material, unlike a script a writer
keeps revising. *(Same source as #2 — the closest precedent ADR 0038 already leaned on.)*

**5. Git cherry-pick, `-x` provenance note.** `git cherry-pick -x` copies one commit's
changes into a different branch ONCE and appends a literal line to the new commit's own
message: `(cherry picked from commit <hash>)`. Change in source: nothing — the copied
commit never updates. Grain: one commit (a bounded, itemized change), not a whole
history. Local-edit protection: total — a cherry-picked commit is immediately an
ordinary commit on its new branch, editable by further commits with no tether back.
Git's own docs are explicit about WHEN this is worth doing: "if you are cherry-picking
between two publicly visible branches... adding this information can be useful" — i.e.
the note is for provenance/audit, never for staying in sync. This is close to a
character-for-character validation of ADR 0038's own stamp design (a permanent,
human-readable "made from X, at this point" note, with zero live behavior). Sources:
[git-scm.com — git-cherry-pick](https://git-scm.com/docs/git-cherry-pick), [Ubuntu
manpage, git-cherry-pick(1)](https://manpages.ubuntu.com/manpages/trusty/man1/git-cherry-pick.1.html).
Checked 2026-08-27.

**6. Git submodule — a pinned pointer, never auto-updating.** A submodule records one
exact commit of another repo; Git will **never** auto-advance it — "submodules do not
track Git refs or branches and are not automatically updated when the host repository is
updated" — the maintainer runs `git submodule update --init --recursive` on purpose.
Grain: a whole external repo, pinned to one commit. Divergence is visible as an ordinary
diff (the submodule's pointer line changed) — plain, dated, checkable, exactly ADR
0004's kind of fact. Cost/failure mode named directly by the sources: silent staleness is
the norm, not the exception — "forgetting this explicit update can result in silent
regressions" — because nothing surfaces the fact that a newer commit exists until a
person goes looking. Sources: [Microsoft ISE Dev Blog — Working with Git
Submodules](https://devblogs.microsoft.com/ise/git-submodules-and-dependencies/),
[cyberdemon.org — Demystifying git
submodules](https://www.cyberdemon.org/2024/03/20/submodules.html). Checked 2026-08-27.

### B. Live transclusion — the source's own words, rendered in a second place

**7. Confluence Excerpt / Excerpt Include macros.** An **Excerpt** marks a passage in a
source page; an **Excerpt Include**, on any other page, renders that exact passage.
"Any changes to the content in the Excerpt macro on the source page will be reflected
in subsequent pages that include that excerpt" — **fully automatic, no accept step, no
button** — the closest real precedent to a truly *live* section-grain link. Grain:
SECTION (a marked excerpt), not whole-page — directly analogous to this studio's own
section unit. Local-edit protection: **none, structurally** — the included content is
never independently editable at the destination; that is not a limitation someone
forgot, it is the entire mechanism (there is nothing there to edit — it is the SAME
rendered content, displayed twice). Cost: this is real, working, automatic live sync
for prose at section grain, and the reason it can afford to be fully automatic is that
it never promises independent rewriting at the destination. Sources: [Atlassian
Support — Add excerpts to a page with the insert excerpt
macro](https://support.atlassian.com/confluence-cloud/docs/insert-the-excerpt-include-macro/),
[Atlassian Community — The Excerpt Include macro just got an
upgrade](https://community.atlassian.com/forums/Confluence-articles/The-Excerpt-Include-macro-just-got-an-upgrade/ba-p/2313888).
Checked 2026-08-27.

**8. Notion synced blocks.** Already in the corpus (`repurposing-research-2026-08-17.md`
§2) — a genuinely bidirectional live mirror, "edit one instance and every instance
updates," with Notion drawing a hard, never-blended line against an ordinary duplicate
or template (a one-time copy with no ongoing relationship). Not re-searched; restated
here because #9 below extends it with the piece the prior pass didn't check — the exit
hatch.

**9. WordPress Synced Patterns, and the "Detach" exit.** The same bidirectional live
mirror as Notion's synced block ("a synced pattern stays identical everywhere it's
used... edit it in one place, and that edit applies to every instance automatically"),
but WordPress's docs name the missing half explicitly: **Detach** — a one-way action
that breaks a specific instance free of the sync, "styling included, not just its
content," after which "you cannot resync it." This is the trade's own name for the
*deliberate, permanent fork* action every live-sync model eventually needs once someone
wants THIS ONE copy to diverge on purpose — the same shape this studio would need if it
ever let a derived section start "live" and later go independent. Sources: [WordPress
support.wordpress.com — Edit and manage
patterns](https://wordpress.com/support/edit-and-manage-patterns/),
[wordpress.org — Synced Patterns
documentation](https://wordpress.org/documentation/article/reusable-blocks/). Checked
2026-08-27.

**10. Obsidian native transclusion (`![[note#^block]]`).** Content "lives in one place
and gets reused by reference, never copied"; editing the source "updates every embed
instantly." The honest, load-bearing detail: **native transclusion is read-only at the
embedding location** — you cannot edit the embedded block from inside the note that
embeds it, only from its own source note; live two-way editing at the embed site exists
only via third-party community plugins (Embed Editor, Sync Embeds), not the shipped
core. Grain: note, heading-section, or single block — the narrowest section-grain live
reference found in this pass. Cost: this is the cleanest real example of "live AND
honest about being live" — nothing pretends the embedded copy is independently
editable, because in the unmodified product it structurally isn't. Sources: [Obsidian
Forum — New plugin: Edit transcluded (embedded) notes
(blocks) in place](https://forum.obsidian.md/t/new-plugin-edit-transcluded-embedded-notes-blocks-in-place/106257),
[DeepWiki — Embeds and
Transclusion](https://deepwiki.com/kepano/obsidian-skills/2.3-embeds-and-transclusion),
[GitHub — Sync Embeds plugin](https://github.com) *(plugin listing, community.obsidian.md/plugins/sync-embeds)*.
Checked 2026-08-27.

**11. DITA `conref`/`conkeyref`.** Already in the corpus (`repurposing-research-2026-08-17.md`
§2) — live transclusion with no staleness state at all, "because there is nothing to go
stale." Not re-searched; the docs-as-code family's purest form, restated for
completeness of the landscape table only.

**12. AsciiDoc `include::` / reStructuredText `.. include::` / LaTeX `\input`,
`\include`.** Static, build-time file inclusion: the including document's SOURCE FILE
never contains the words, only a reference, and the words appear only when the
document is compiled/rendered. Change in source: takes effect on the NEXT build, not
live in any editing session. Grain: whole file or a tagged region. Local-edit
protection: not applicable — there is no "derived document" object at all, only one
source of truth and many rendered outputs. Cost: this only works when every output is a
mechanical RENDERING of the same underlying prose (documentation, not a newsletter
written in its own voice) — the single sharpest example in this whole landscape of a
model that assumes zero divergence between outputs. *(General, well-documented
convention; not independently re-searched this pass — cited for completeness of the
docs-as-code family.)*

### C. Live pointer, resolved at USE time, never copied at all

**13. Contentful External References.** A reference field can point straight at LIVE
data in an external system (e.g. a Shopify product, a Cloudinary asset) "without
duplicating data" — resolved fresh via the GraphQL API at delivery/render time. Grain:
one field/entry. Cost: this is the most extreme "never copy, always fetch" end of the
spectrum found in this pass — impossible for a derived DOCUMENT the writer needs to
independently rewrite, since there is nothing local to rewrite; useful only as a naming
precedent for "a value that is NEVER a copy, ever." Source: [Contentful — Contentful
vs Storyblok](https://www.contentful.com/contentful-vs-storyblok/). Checked 2026-08-27.

**14. Word/Excel OLE "Paste Special ▸ Paste Link" vs. plain "Paste" (Embed).**
Microsoft's own distinction, named exactly: *"If you don't want the data to update in
Word it's called Embedding; if you do want the data to update, it's called Linking."* A
linked object refreshes when the document opens (`UpdateLinksAtOpen`) or on manual
recalculation; an embedded object is "like a snapshot... a copy," frozen forever. This
is the SAME fork ADR 0038 already chose (Embed) named as an explicit, decades-old,
binary, industry-standard choice with its own vocabulary — not an invented dichotomy.
Cost, named directly by the sources: OLE links "always include the complete path to the
linked file" and break the moment a file moves — the whole-document link's classic
brittleness. Sources: [Microsoft Support — Paste
Special](https://support.microsoft.com/en-us/office/paste-special-e03db6c7-8295-4529-957d-16ac8a778719),
[Microsoft Support — Linked objects and embedded
objects](https://support.microsoft.com/en-us/word/linked-objects-and-embedded-objects).
Checked 2026-08-27.

**15. Google Sheets `IMPORTRANGE`.** A live cross-file formula: "does auto-update — when
the source data changes, the destination refreshes automatically... typically wait 30
to 60 seconds." Grain: a cell RANGE. Local-edit protection: none — the imported range is
read-only at the destination (you extend the sheet by adding columns *beside* the
imported range, never inside it — a real, simple, working convention for "shared
range stays untouchable, your own additions live right next to it"). Cost: fully
automatic with no accept step works here specifically because spreadsheet CELLS are
values, not prose a person is mid-sentence rewriting. Source: [Sheets Bootcamp — Does
IMPORTRANGE Auto-Update?](https://www.sheetsbootcamp.com/importrange/auto-update/).
Checked 2026-08-27.

**16. Airtable lookup/rollup fields.** "Updates to the original field will automatically
persist in the lookup" — live, automatic, field-grain, no accept step, same shape as
`IMPORTRANGE`. The cautionary detail: when a linked record is deleted or a filter
condition breaks, the field **goes silently blank** rather than surfacing a visible
"source missing" state — the opposite of this studio's own "greyed, never hidden" law
(ADR 0013) and the opposite of ADR 0038's own `source-missing` state, which says so in
words. Source: [Airtable Help Center — Lookup field
overview](https://support.airtable.com/articles/8927322518-lookup-field-overview), [Airtable
Help Center — Rollup field
overview](https://support.airtable.com/articles/7497685062-rollup-field-overview).
Checked 2026-08-27.

### D. Field-grain live reference INSIDE otherwise-static prose

**17. Zotero's Word/LibreOffice plugin — citation FIELD codes.** A citation is inserted
as a live field (stored as a Word field code, not plain text) inside a document that is
otherwise ordinary static prose. Explicit **Refresh** updates every citation and the
bibliography to match the current Zotero library; a style change "will automatically
update the document... the next time you refresh." A separate, explicitly **irreversible
Unlink** action strips the field codes and freezes the citation as plain text forever —
Zotero's own guidance: only do this on "the final copy." Grain: ONE CITATION (a small,
bounded fact), not the whole document — the sharpest example in this pass of a HYBRID
model: 99% static writer's prose, with specific FACTS kept live as fields, refreshed on
demand rather than automatically. Sources: [Zotero Documentation — Using the Word
Plugin](https://www.zotero.org/support/word_processor_plugin_usage), [Zotero Forums —
Refresh citations and
bibliography](https://forums.zotero.org/discussion/85630/refresh-citations-and-bibliography).
Checked 2026-08-27.

**18. Word's own field codes (`REF`, `TOC`, cross-reference fields).** The general
mechanism Zotero's plugin is built on: a field is a live placeholder resolved on demand
(F9) or on open/print, sitting inside otherwise static text. Not independently
re-searched this pass (well-established Office behavior); named for completeness — the
generalized version of #17: a derived document could hold a FEW live fields (a title, a
key figure, a date) inside prose that is otherwise the writer's own, never-touched
words.

### E. Automatic propagation WITH per-element local-edit protection (the override family)

**19. Figma: main component → instances, with per-property overrides.** "Any instance
you create is linked to the main component, and when you make changes to the main
component, Figma will apply any changes... to any linked instances" —
**automatic, no accept button.** But any property an instance has been individually
edited on (a color, a piece of text, a swapped icon) becomes an **override**, and an
override is protected: the main component's later changes propagate to everything
EXCEPT the overridden property on that one instance. A separate, explicit **"Push
overrides to main component"** action lets a designer promote one instance's local edit
back up to the shared source (only within the same file). Grain: PER PROPERTY, not
per-instance and not per-file — the finest-grained model in this whole landscape.
Cost/known failure mode named directly by Figma's own forum: overriding one element
inside a nested "slot" can mark the WHOLE slot overridden, silently blocking
propagation to sibling properties inside it that were never touched — a real,
documented edge case in an otherwise well-regarded mechanism. Sources: [Figma Help
Center — Edit main
components](https://help.figma.com/hc/en-us/articles/360038665934-Edit-main-components),
[Figma Blog — How We Rebuilt the Foundations of Component
Instances](https://www.figma.com/blog/how-we-rebuilt-the-foundations-of-component-instances/),
[Figma Forum — overriding one element inside a slot marks the entire slot as
overridden](https://forum.figma.com/report-a-problem-6/overriding-one-element-inside-a-slot-marks-the-entire-slot-as-overridden-51686).
Checked 2026-08-27.

**20. Adobe InCopy ↔ InDesign — a real writer/designer split workflow.** The closest
real precedent found for "two people, two tools, one underlying content, kept in sync
without silently overwriting either side's work." A designer exports a layout's text
frames to linked InCopy content files (`.icml`); writers edit those files directly
(format within the layout's limits); a built-in check-in/check-out system prevents two
people editing the same content at once; and — the load-bearing mechanism — **every
edit is TRACKED, not silently merged**: "whenever anyone adds, deletes, or moves text
within an existing story, the change is marked in the Story Editor... you can then
accept or reject the changes," the same accept/reject vocabulary as ADR 0038's own
"never a merge, never automatic." Grain: whole linked story (a text frame's content),
not per-section. Cost: this is a genuine two-DOCUMENT (well, two-representation)
relationship kept honest through human-reviewed change tracking rather than automatic
merge or automatic silence — the real-world template for "keep two things related
without either side losing control," but it assumes a check-in/check-out server
workflow this studio's local-first, single-writer model doesn't have a use for.
Sources: [Adobe Help Center — How to create & use Adobe InCopy CC
workflows](https://helpx.adobe.com/id_en/incopy/using/using-incopy-workflow.html), [Adobe
Help Center — Understanding a basic managed-file
workflow](https://helpx.adobe.com/be_en/incopy/desktop/work-with-indesign/incopy-workflow-overview/basic-managed-file-workflow.html).
Checked 2026-08-27.

### F. Never fork at all — the single-sourcing / shared-canonical-text family

**21. MadCap Flare / RoboHelp — snippets, variables, conditional text.** The enterprise
technical-writing answer to "one body of content, several outputs that need to differ
slightly," and it is architecturally DIFFERENT from every model above: there is **no
second, independently-owned document at all.** A **snippet** is a reusable content
fragment inserted into many topics (edit the snippet once, every topic using it changes
— live, automatic); a **condition** tags spans of text as belonging to certain
audiences/outputs, so the SAME snippet can render different visible content per output
target without ever forking into a second file; **variables** substitute small values
(a product name, a version number) per output. "Make changes once in the source file
and have them reflected across all outputs automatically." Grain: any span, from a
whole topic down to a few words. Cost — the honest, structural one: this only works
because Flare's "outputs" are RENDERINGS (a PDF, a web help site, a CHM file) of one
authored source, never separately-owned prose a person rewrites in a different voice.
Adopting this model for real would mean the newsletter/thread/article are not
documents at all but VIEWS of the script with conditions toggled — the single most
architecturally different option in this whole landscape, and the one that would cut
hardest against "the derived document is an ordinary document the writer owns
completely" (ADR 0038's own opening promise). Sources: [MadCap Software — Single
Source Authoring Software &
Tools](https://www.madcapsoftware.com/products/flare/single-sourcing.aspx), [MadCap
Software — Four Advanced Tips to Make the Most of Snippets in MadCap
Flare](https://www.madcapsoftware.com/blog/four-advanced-tips-to-make-the-most-of-snippets-in-madcap-flare/).
Checked 2026-08-27.

### G. Not a content-sync model at all, but a genuinely different axis — worth knowing about

**22. Mailchimp RSS-to-email.** Not a persistent editable derived document AT ALL.
"Whenever there's new content on your blog... Mailchimp will automatically generate an
email newsletter using the latest posts... and send it." There is no draft that sits
around going stale, because nothing is materialized until send time — the newsletter is
recomputed FRESH from the live source feed at the moment it is needed, every time. This
is a different axis entirely from "copy vs. link": **WHEN** the derived content is
made — at creation (this studio, Scrivener, Descript), continuously (Notion, Confluence,
IMPORTRANGE), or at the moment of USE/export (Mailchimp, and — inside this same studio
— Hand off's own packet assembly, which already recomputes chapters/captions/pronunciation
lists fresh at export time from the current document, per `derivedChapters` and its
siblings). Cost/fit: wrong for THIS use case specifically because the whole point of a
newsletter/thread/article is that the WRITER rewrites it in a different voice over
time — there is no "fresh compute" that could stand in for that authored rewrite.
Named for completeness, not recommended. Source: [Mailchimp — RSS-To-Email
Feeds](https://mailchimp.com/features/rss-to-email/). Checked 2026-08-27.

**23. NLE media relink (Premiere Pro / DaVinci Resolve — "offline"/"online" media).**
Not a content-sync model — a FILE-PATH pointer model. A clip in a timeline references
an external media file by path; if the file moves, the clip goes visibly "offline" (a
named, loud state, not a silent blank) until the editor manually relinks it, optionally
letting the tool "relink others automatically" by matching filename/extension. Named
here because it is the closest real-world sibling to this studio's OWN
`MaterialPassageLink` attach/detach mechanism (ADR 0020) — both are "a pointer that can
go stale, surfaces loudly when it does, and needs an explicit act to repair" — just at
the grain of a whole external FILE rather than an anchored text range. Sources: [Adobe
Help Center — Relinking offline media in Premiere
Pro](https://helpx.adobe.com/africa/premiere-pro/using/relinking-media.html), [Adobe
Help Center — Manually locate and relink offline media in
Premiere](https://helpx.adobe.com/premiere/desktop/organize-media/file-organization/manually-locate-and-relink-offline-media.html).
Checked 2026-08-27.

---

## The honest gap

No source found in this pass — corpus or web — describes a **pre-production,
multi-document writing tool** (several independently-voiced documents cut from one
script, before anything is produced) with a sync model at all. Every precedent above is
a cross-domain analogy: design systems (Figma), code (Git), spreadsheets (Sheets,
Airtable), CMS (Confluence, WordPress, Contentful), reference management (Zotero),
print/editorial production (InCopy), and technical documentation (Flare, DITA). That
matches the finding `transcripts-captions-and-translation.md` already recorded for a
related question (no pre-production multi-language SCRIPT-authoring precedent exists
either) — this appears to be a structural gap in the trade, not something this search
missed. Every recommendation in `../reference/build-wave-grounding-2026-08-27.md` §G11
is built by ADAPTING a cross-domain model to this studio's own constraints, not by
transcribing one whole.

## Found along the way

- **The "silent blank" vs. "loud missing" fork (Airtable vs. this studio's own ADR
  0038/0020) is real and worth carrying forward as a standing check**: any future
  live-ish reference this studio builds should be audited against Airtable's own
  documented failure mode (a broken link renders as nothing, not as a visible
  "source missing" row) before it ships, because ADR 0013's "greyed, never hidden" law
  already forbids exactly that shape.
- **"Detach" (WordPress) and "Unlink" (Zotero) are the trade's two real names for the
  same act** — a deliberate, explicit, usually-irreversible action that ends a live
  relationship and freezes the copy as ordinary content. If this studio ever ships a
  live-ish reference (even at small field grain, per §D), it will eventually need this
  exact exit action, named plainly, and both real precedents warn it should be
  irreversible and require confirmation rather than being a quiet toggle.
- **Word's own field-code mechanism (§18, generalized from Zotero's plugin) is a
  genuinely small, cheap idea an ADR could adopt without touching the whole-document
  question at all**: nothing stops a FUTURE pass from letting a derived document hold
  one or two live FIELDS (say, the source's title, or a single named stat) inside
  otherwise-static prose, refreshed only on an explicit action — a much smaller move
  than deciding the whole-document sync model, and orthogonal to it.
- **Scrivener's Collections (§2) is a real, working answer to a DIFFERENT question
  this pass was not asked** — "give me another arrangement of the SAME prose," not
  "give me a differently-voiced derivative" — kept here so it is not lost if a future
  need (e.g., a reading order or a compiled multi-document view) turns out to actually
  be that question instead.
- **`LengthUnit`'s reserved `'posts'` unit** (already noted in
  `repurposing-research-2026-08-17.md` §4, restated here because it came up again
  while reading `derivedDocument.ts`) is still unused by any shipped Format —
  unrelated to sync, but a live loose end in the same file family.

## Sources (full list)

[git-scm.com — git-cherry-pick](https://git-scm.com/docs/git-cherry-pick) ·
[Ubuntu manpage — git-cherry-pick(1)](https://manpages.ubuntu.com/manpages/trusty/man1/git-cherry-pick.1.html) ·
[Microsoft ISE Dev Blog — Working with Git Submodules](https://devblogs.microsoft.com/ise/git-submodules-and-dependencies/) ·
[cyberdemon.org — Demystifying git submodules](https://www.cyberdemon.org/2024/03/20/submodules.html) ·
[Atlassian Support — Add excerpts to a page or live doc](https://support.atlassian.com/confluence-cloud/docs/insert-the-excerpt-include-macro/) ·
[Atlassian Community — The Excerpt Include macro just got an upgrade](https://community.atlassian.com/forums/Confluence-articles/The-Excerpt-Include-macro-just-got-an-upgrade/ba-p/2313888) ·
[WordPress.com Support — Edit and manage patterns](https://wordpress.com/support/edit-and-manage-patterns/) ·
[wordpress.org — Synced Patterns (Reusable blocks) documentation](https://wordpress.org/documentation/article/reusable-blocks/) ·
[Obsidian Forum — Edit transcluded (embedded) notes (blocks) in place](https://forum.obsidian.md/t/new-plugin-edit-transcluded-embedded-notes-blocks-in-place/106257) ·
[DeepWiki — Embeds and Transclusion (kepano/obsidian-skills)](https://deepwiki.com/kepano/obsidian-skills/2.3-embeds-and-transclusion) ·
[Contentful — Contentful vs Storyblok](https://www.contentful.com/contentful-vs-storyblok/) ·
[Microsoft Support — Paste Special](https://support.microsoft.com/en-us/office/paste-special-e03db6c7-8295-4529-957d-16ac8a778719) ·
[Microsoft Support — Linked objects and embedded objects](https://support.microsoft.com/en-us/word/linked-objects-and-embedded-objects) ·
[Sheets Bootcamp — Does IMPORTRANGE Auto-Update?](https://www.sheetsbootcamp.com/importrange/auto-update/) ·
[Airtable Help Center — Lookup field overview](https://support.airtable.com/articles/8927322518-lookup-field-overview) ·
[Airtable Help Center — Rollup field overview](https://support.airtable.com/articles/7497685062-rollup-field-overview) ·
[Zotero Documentation — Using the Word Plugin](https://www.zotero.org/support/word_processor_plugin_usage) ·
[Zotero Forums — Refresh citations and bibliography](https://forums.zotero.org/discussion/85630/refresh-citations-and-bibliography) ·
[Figma Help Center — Edit main components](https://help.figma.com/hc/en-us/articles/360038665934-Edit-main-components) ·
[Figma Blog — How We Rebuilt the Foundations of Component Instances](https://www.figma.com/blog/how-we-rebuilt-the-foundations-of-component-instances/) ·
[Figma Forum — overriding one element inside a slot marks the entire slot as overridden](https://forum.figma.com/report-a-problem-6/overriding-one-element-inside-a-slot-marks-the-entire-slot-as-overridden-51686) ·
[Adobe Help Center — How to create & use Adobe InCopy CC workflows](https://helpx.adobe.com/id_en/incopy/using/using-incopy-workflow.html) ·
[Adobe Help Center — Understanding a basic managed-file workflow](https://helpx.adobe.com/be_en/incopy/desktop/work-with-indesign/incopy-workflow-overview/basic-managed-file-workflow.html) ·
[MadCap Software — Single Source Authoring Software & Tools](https://www.madcapsoftware.com/products/flare/single-sourcing.aspx) ·
[MadCap Software — Four Advanced Tips to Make the Most of Snippets in MadCap Flare](https://www.madcapsoftware.com/blog/four-advanced-tips-to-make-the-most-of-snippets-in-madcap-flare/) ·
[Mailchimp — RSS-To-Email Feeds](https://mailchimp.com/features/rss-to-email/) ·
[Adobe Help Center — Relinking offline media in Premiere Pro](https://helpx.adobe.com/africa/premiere-pro/using/relinking-media.html) ·
[Adobe Help Center — Manually locate and relink offline media in Premiere](https://helpx.adobe.com/premiere/desktop/organize-media/file-organization/manually-locate-and-relink-offline-media.html) ·
plus in-repo: `packages/core/src/derivedDocument.ts`, `docs/studio/decisions/0038-one-script-many-outputs.md`,
`docs/studio/decisions/0020-exact-material-passage-links.md`, `docs/studio/research/seeded-section-templates-and-roles.md`,
`docs/studio/reference/repurposing-research-2026-08-17.md`.

Checked 2026-08-27.
