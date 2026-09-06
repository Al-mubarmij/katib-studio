# When one research item rests on more than one source — how real tools model it, and where metadata sits beside a long body

**Provenance:** Claude Opus 5 · main session · 2026-09-03

**Index summary (moved from `INDEX.md` 2026-09-04, ADR 0154's one-line-per-entry rule; text unchanged):** Grounds ADR 0170.

**Index summary (moved from INDEX.md on 2026-09-06, ADR 0154's one-line-per-entry rule; text unchanged):** how real tools model several sources on one reference item (Zotero's repeatable Creator rows and unbounded attachments, Notion's relation property, Scrivener's Bookmarks, GOV.UK's "Add another"), where a citation sits relative to a long body (HTML's own spec and every major citation style: BELOW), and what WCAG 1.4.8's "mechanism" adds to the corpus's existing MIXED verdict on reading width.

**Index summary (written 2026-09-03):** two open questions, one pass. **(1) Many sources on one item — the obvious design is REFUTED.** No surveyed reference tool ships a repeatable "Source" *field*: Zotero, Notion, Scrivener and DEVONthink all answer "more than one source" with **a list of child rows that POINT at something**, added through a picker, a menu or a drag. Zotero alone ships four distinct mechanisms — repeatable **Creator rows** (the only repeatable text-field set in its item pane, and the most precisely documented control found anywhere: *"plus button at the end of the last creator field"*, *"minus button at the end of the creator field"*, reorder by *"clicking a creator field label and selecting 'Move Up' or 'Move Down'"* — **menu items, no drag** — plus Shift-Enter to add the next row), unbounded **child attachments** whose third option is literally **"Attach Link to URI…"**, a reciprocal-but-not-transitive **Related** list added through an **Add** button and an item picker, and unbounded notes/annotations. **Scrivener's Document Bookmarks** is the closest writing-tool match: an unbounded per-document list in the Inspector, added from a **"…"** menu (*"Add Internal Bookmark"* / *"Add External Bookmark"* / *"Add External File Bookmark"*) or by drag, with the selected row's content previewed underneath. **Notion** uses a relation property, multi-value by default with an explicit **`1 page` / `No limit`** setting, values added through a search picker and removed by a hover **`–`** (reorder: **not documented**). **The cheapest precedent, easily missed:** Obsidian ships a **List** property type — multiple values, one per line — so the multi-value answer can be a field TYPE, not a new control. **If it must be a repeated field, the form is the GOV.UK "Add another" pattern:** numbered fieldsets, each with its own *"Remove [item] N"* at its bottom (with a published zoom-accessibility reason for that position), one *"Add another [item]"* button at the end, explicitly scoped to *"a small amount of information, ideally only a few times"* — and **no reorder** on the pattern page, though the GOV.UK Publishing component ships an opt-in SortableJS drag with a no-JS **order-index** fallback. **Reorder is the honest negative result: drag is the minority answer.** The **standards** contradict the premise outright — DACS 5.2.3 records several acquisitions as ONE narrative element pluralised in prose (*"gifts in 1941 and 1953"*), Dublin Core repeats the ELEMENT rather than widening the field, MLA chains **containers** inside one entry. **(2) The source below the long body — CONFIRMED, at spec level.** MDN states the HTML specification's rule that *"attribution for the quotation, if any, must be placed outside the `<blockquote>` element"*, and its worked example puts it **after**; APA and MLA both put the parenthetical citation **after the final punctuation** of a block quote. Metadata ABOVE a long body is a FORM convention, not a READING one — with one real exception worth knowing: **Obsidian puts properties on top and offers a `Hidden` setting instead** (*"properties remain accessible via the sidebar"*), a third option the owner's report does not consider. **On width, the corpus's existing MIXED verdict stands** (§5 of `research-materials-and-reference-readers.md`) and gains a standards ceiling: **WCAG 1.4.8 (AAA) names 80 characters (40 CJK) and asks for "a mechanism", not a hard cap** — so a width control satisfies the standard where a rigid 70ch does not; Firefox Reader View now offers width, line spacing, character/word spacing and alignment. **And the owner's "too much margin" is two different defects on two surfaces:** on `MaterialView` it is the **70ch cap's auto margins** (32px padding is a rounding error beside them); in the beside-pane there is **no cap at all** and it is the 16px padding against an 18rem floor. Checked 2026-09-03.

**Why this entry exists.** A Material (`MaterialItem`, `packages/core/src/document.ts:181-221`) carries exactly ONE `source: string` — "Where it came from — a citation or a URL" — rendered as a single text `<input>` with the placeholder "Link or citation" (`MaterialReader.tsx:604-616`), positioned ABOVE the body textarea in the shared field stack (Title · **Source** · body · Sourcing facts · Passage links, `MaterialReader.tsx:588-640`). Two owner reports need grounding before either is built: (a) one research item genuinely resting on several sources has nowhere to say so; (b) the reader's margin is too big for long texts and the Source belongs below the body, not above it.

**Out of scope, stated plainly:** nothing here concerns importing, fetching, resolving, or checking a source automatically — Katib never fetches anything and this pass looked for none of it. Nothing here concerns scoring, ranking, or a verdict on a source's quality (ADR 0004).

---

## 0. What the corpus already answers — do not re-buy these

Read first, per the research-first rule. `docs/studio/research/research-materials-and-reference-readers.md` (checked 2026-08-21, index summary refreshed 2026-09-03) already settles four things this pass therefore did NOT re-search:

1. **Reading width is MIXED, and the defect is rigidity, not the number** (§5, verdict rows (f) and (i)). 50–75 CPL is a real general body-text rule (UXPin), iA Writer ships 64/72/80 presets, the studio's 70ch sits inside the range — but Firefox Reader View ships an adjustable **440–1420px** width control and Notion ships a per-page **Full width** toggle, so every real reader/editor hybrid makes the cap escapable. **The standard-backed fix is a width control, not a flat full-width change.** This pass builds on that rather than re-deriving it; see §6 for what it adds.
2. **Zotero has no "Direct quotation" field and no "used" field** (§3) — a quotation is an **annotation** or a **child note**, and *a source can carry any number of either, not one fixed slot*. That sentence is the corpus's own existing seed of this pass's answer: Zotero's response to "more than one of this thing" has always been *an unbounded child list*, never a second field.
3. **Zotero's Rights field is real** (§3) and **Ulysses' "Material sheets"** (§2) are the nearest whole-concept precedents already recorded.
4. **A panel names itself once; one control opens and closes it** (§4) — settled, not revisited.

From `sourcing-disclosure-and-material-facts.md` (checked 2026-08-22): **DACS** already supplies the studio's `acquisition` / `accessLimits` / `unknowns` / `licenceSource` fields, each as a **named single element**, and the entry records that DACS's *Immediate Source of Acquisition* is written as "Gift of [Name], [date]". That entry did NOT ask whether those elements repeat — which is exactly the gap this pass fills (§4).

From `inspector-and-properties-panels.md` (2026-08-22): a docked properties pane is **stacked collapsible property groups**, never one flat form — After Effects Properties, Premiere Effect Controls, Figma Design panel. Relevant to §5's placement question, already verified, not re-fetched.

From `pointing-at-a-fact-that-lives-elsewhere.md` (2026-08-20): the label of a pointer is **the destination's name**, never a raw path or "Learn more". Directly reusable for how a source row is titled.

---

## 1. The design-system answer to "one more of these" — the "Add another" pattern

This is the oldest, plainest, most-documented answer in the whole pass, and two independent
government implementations of it were fetched directly.

**Ministry of Justice Design Patterns (GOV.UK family) — "Add another".** Fetched
[design-patterns.service.justice.gov.uk/components/add-another](https://design-patterns.service.justice.gov.uk/components/add-another),
2026-09-03. The component's exact shape:

- Each repeated group is a **fieldset with a numbered legend** — "*[Item name] [number]*",
  e.g. "Participant 1", "Account 2".
- Each group carries **its own remove button, labelled with the item and its number** —
  "*Remove [item] [number]*", e.g. "Remove participant 1" — positioned **at the bottom of
  that section**. The page states the position is load-bearing: *"do not change the button
  position, as this may make it harder for zoom users."*
- One **secondary-style button at the end of the whole set**, labelled
  "*Add another [item]*" (e.g. "Add another participant").
- **No reorder.** The documentation makes no mention of reordering; groups keep their
  creation order and are numbered 1, 2, 3.
- **A stated scope limit, and it matters here:** the pattern is for collecting *"a small
  amount of information, ideally only a few times."* When users need to add items *"many
  times"*, the guidance sends you to the separate **"add to a list"** pattern instead.

**GOV.UK Publishing Components — `add_another`.** Fetched
[components.publishing.service.gov.uk/component-guide/add_another](https://components.publishing.service.gov.uk/component-guide/add_another),
2026-09-03. The same pattern, implemented, with two differences worth recording:

- Each item is a **fieldset with a legend**; the add control's text is a parameter
  (`add_button_text`, documented examples "Add another person", "Add an employee").
- **Removal is a checkbox**, not a button — a GOV.UK checkbox labelled "Delete", named
  `[item][_destroy]`. The component's own reason, quoted: *"The checkboxes and empty field
  are required to allow users without javascript to add new items and remove existing
  items from the list."* So the button-vs-checkbox split here is a progressive-enhancement
  artefact of a server-rendered stack, not a UX preference — a client-side app (which the
  studio is) has no reason to copy the checkbox.
- **This one DOES ship reorder**, optionally: `sortable: true` enables drag rearrangement
  via SortableJS, and without JavaScript *"a set of inputs will be shown allowing users to
  provide an order index for each item"* (an `order_input` per item). **This corrects the
  common belief that the GOV.UK family has no reorder answer** — the pattern page has
  none; the shipped component has an opt-in one.

**Verdict: CONFIRMED as the baseline form for a repeatable set of same-shaped rows.**
A stack of identical field groups, each with its OWN remove control adjacent to it, and
ONE add control at the end of the set. Two independent GOV.UK-family sources, one of them
carrying a directly-quoted accessibility reason for the remove control's placement.
Reorder is **optional and opt-in**, never assumed. Scope caveat, quoted above: this shape
is explicitly for a FEW repetitions — which is exactly the "one item, two or three
sources" case, and explicitly NOT the "hundreds of rows" case.

---

## 2. Zotero — one identity, one URL field, and three unbounded child lists

Zotero is the closest genre match in existence: a tool whose entire job is "one research
item, its citation, and the reading kept beside it." What it does with *more than one
source on one item* is the load-bearing finding of this pass, and it is **not** a
repeatable Source field.

**2a. The item's own fields are SINGLE-valued, except Creators.** The corpus already
records the full field list (`research-materials-and-reference-readers.md` §3, off
[zotero.org/support/kb/item_types_and_fields](https://www.zotero.org/support/kb/item_types_and_fields)):
one **URL**, one **DOI**, one **Archive**, one **Call Number**, one **Rights**. There is no
second URL field and no way to add one. Re-checked against the fields documentation
2026-09-03; unchanged.

**2b. Creators are the ONE genuinely repeatable row-set in the item pane — and its exact
control shape is documented.** Fetched
[zotero.org/support/adding_items_to_zotero](https://www.zotero.org/support/adding_items_to_zotero),
2026-09-03. Quoted directly from that page:

- **Add:** click the *"plus button at the end of the last creator field"*.
- **Remove:** *"clicking the minus button at the end of the creator field"*.
- **Reorder:** *"clicking a creator field label and selecting 'Move Up' or 'Move Down'"* —
  i.e. **the row's own LABEL is the menu trigger**, and reorder is **menu items, not a drag
  handle**.
- **Shape switch per row:** buttons labelled *"Switch to single field"* / *"Switch to two
  fields"* (one-name vs. first/last).
- **Keyboard add:** *"Type Shift-Enter/Return to move immediately to a new creator field."*

So Zotero's repeatable row = per-row `+` and `−` at the row's end, reorder by a menu on the
row label, and a keyboard shortcut that adds the next row without leaving the keyboard.
**This is the most precisely documented repeatable-row control found anywhere in the pass**,
and it is in the single most relevant product.

**2c. "Many sources on one item" is answered by CHILD ATTACHMENTS, and one of the three
attachment types is literally a URL.** Fetched
[zotero.org/support/attaching_files](https://www.zotero.org/support/attaching_files),
2026-09-03. The paperclip **"Add Attachment"** button's exact options are
*"Attached Stored Copy of File…"*, *"Attach Link to File…"*, and **"Attach Link to URI…"** —
the last accepting `http://`, `https://`, `onenote://`, `evernote://`. The documentation
states no limit on attachments per item. **So a Zotero item that rests on three web pages
carries one canonical URL in the item's own field and the other two as child
"Link to URI" attachments in an unbounded list beneath it** — not as a second and third
URL field.

**2d. And "this item relates to that item" is a fourth mechanism again — Related.** Fetched
[zotero.org/support/related](https://www.zotero.org/support/related), 2026-09-03.
*"Relations can be set up between any pair of items in a library."* The flow is: select the
item → the **"Related"** tab in the right pane → an **"Add"** button → a pop-up item picker
(multi-select with Ctrl/Cmd/Shift) → **"OK"**. Relations are **automatically reciprocal**
(*"when you relate item A to B, B will be automatically related to A"*) and explicitly
**not transitive**. The page does not document removal, and no maximum is stated — both
recorded as gaps rather than guessed.

**Verdict: CONFIRMED, and it reframes the question.** Zotero — the tool most entitled to
ship a repeatable Source field — ships **four** different answers instead, each for a
different sense of "another source":
1. *Another author of this same item* → repeatable Creator rows (`+`/`−`, menu reorder).
2. *Another copy/location of this same item* → an unbounded child attachment list, including
   **Attach Link to URI…** for a bare URL.
3. *Another item this one relates to* → a **Related** list, added through a **picker**, reciprocal.
4. *Another remark about a passage* → notes and annotations, unbounded (corpus §3).

The design consequence for Katib is direct: before choosing a control, decide **which of
these four senses** the owner's "more than one source" actually is. Only sense 1 is a
repeatable field; senses 2 and 3 are lists of child things added through a picker or a menu.

---

## 3. Notion, Scrivener, DEVONthink — three more shapes, none of them a repeated field

**3a. Notion — a RELATION property, multi-value by default, with an explicit limit setting.**
Fetched [notion.com/help/relations-and-rollups](https://www.notion.com/help/relations-and-rollups),
2026-09-03. Quoted:

- Multi-value is the default, and single-value is the deliberate restriction: *"you can
  choose to limit the number of pages that can be included in your relations property —
  with the option to select `1 page` or to have `No limit`"*; with `1 page`, *"people using
  your database will only be able to select 1 page in the relation."*
- **Add:** *"click in a cell in this relation column, [and] you'll bring up a menu where you
  can search for and choose items from the other database to add"* — a **searchable picker**,
  not a text field.
- **Remove:** *"hover over and then click the `–` button on the right"* — a per-value minus,
  revealed on hover. (Same glyph as Zotero's creator row, independently.)
- **Order:** **not documented.** Notion's own help page says nothing about reordering the
  values in a relation. Recorded as a gap; do not cite Notion for reorder.

**3b. Scrivener — Document Bookmarks: an unbounded per-document list of pointers, in the
Inspector, with a live preview underneath.** Fetched
[literatureandlatte.com/blog/use-bookmarks-in-scrivener-projects-to-link-to-internal-and-external-files](https://www.literatureandlatte.com/blog/use-bookmarks-in-scrivener-projects-to-link-to-internal-and-external-files),
2026-09-03. This is the closest match in a *writing* tool to "one document, several things
it rests on":

- **Where:** the Inspector, under a **Bookmarks icon**. **Document Bookmarks** belong to the
  currently-viewed document and are invisible on any other; **Project Bookmarks** are
  project-wide.
- **Add:** a **"…" menu** on the list, whose options are exactly *"Add Internal Bookmark"*
  (a project item), *"Add External Bookmark"* (a web link), and *"Add External File
  Bookmark"* (a file on disk) — **plus drag**: *"drag documents, external files, or web
  links to this area to add them as bookmarks."*
- **How many:** no limit stated.
- **And the part worth copying:** selecting a bookmark **previews it in place, below the
  list** — *"thumbnails for photos, cover pages for PDF documents"*, and for a website a
  **"Load Web Page"** button. So the list is a list of *rows*, and the *content* of the
  selected row renders beneath it in the same panel.

**3c. DEVONthink — item links, custom metadata, and no evidence of a repeatable URL field.**
Fetched [devontechnologies.com/apps/devonthink/linking](https://www.devontechnologies.com/apps/devonthink/linking),
2026-09-03. DEVONthink's answer to relating things is **item links** (*"unique URLs (item
links) to link to documents, groups, and databases"*, usable in any app that supports URLs),
**WikiLinks** (*"turn your database into a dynamic network of linked information"*),
**annotations** (*"detailed annotations as Markdown or RTF, firmly linked to the document"*),
and **custom metadata** where you *"define your own metadata for your documents and choose
from various data types"* — item links among the offered types. **Honest limit of this
source:** the page does not state whether a record's URL field can hold more than one value,
and no "See Also" description appears on it. **Not confirmed either way; do not cite
DEVONthink for a multi-URL field.** What it does confirm is a third independent tool
answering "more than one source" with *links out to other records*, never with a second
copy of the field.

**Verdict across §2–§3: CONFIRMED, unanimously, and it is a negative result about the
obvious design.** Four reference tools (Zotero, Notion, Scrivener, DEVONthink) — none ships
a repeated `source` text field. All four answer with **a list of child rows, each pointing
at something, added through a picker, a menu, or a drag** — and in three of the four the
row's *content* is available from the row (Zotero's attachment opens, Scrivener previews
in the Inspector, Notion's chip opens the related page). The only repeated *text field*
found anywhere in the pass is Zotero's Creator rows, and those repeat because a work
genuinely has several authors of the same kind — not because a citation has several parts.

---

## 4. The description standards — how many "sources" attach to one described thing

This is where the answer diverges most sharply from the software, and it cuts against the
obvious design.

**4a. Dublin Core — repeat the ELEMENT, do not widen the field.** The DCMI Usage Guide,
fetched [dublincore.org/specifications/dublin-core/usageguide/elements/](https://www.dublincore.org/specifications/dublin-core/usageguide/elements/),
2026-09-03, is consistent about multi-value: *"If in doubt about what constitutes the title,
repeat the Title element and include the variants in second and subsequent Title
iterations"*; *"When including terms from multiple vocabularies, use separate element
iterations"*; *"When more than one category of format information is included in a single
record, they should go in separate iterations of the element"*; *"If the content is in more
than one language, the element may be repeated."* The guide's single alternative to
iteration is a **semicolon-separated list** for Subject keywords — offered as a fallback,
not the preferred form. **Honest correction to a widely repeated claim:** the sentence "all
Dublin Core elements are optional and repeatable" is commonly attributed to the DCES
specification page itself; that page
([dublincore.org/specifications/dublin-core/dces/](https://www.dublincore.org/specifications/dublin-core/dces/),
fetched 2026-09-03) does **not** carry such a statement. The repeatability is evidenced by
the Usage Guide's iteration instructions above, which is what this entry cites. Confidence:
high for "iteration is the standard's answer to multi-value"; **do not quote the
"optional and repeatable" line as a DCES quotation.**

The two Dublin Core elements that matter here are defined on the DCES page as:
**Source** — *"A related resource from which the described resource is derived"* — and
**Relation** — *"A related resource."* Source is the *derived-from* case; Relation is the
general case. That is the same split Zotero draws between an attachment (a copy of *this*
item) and a Related item (a *different* item). Three independent systems, one distinction.

**4b. DACS — one narrative element, worded in the plural, for several acquisitions.**
Fetched [DACS 5.2 — Immediate Source of Acquisition](https://saa-ts-dacs.github.io/dacs/06_part_I/06_chapter_05/02_immediate_source_of_acquisition.html),
2026-09-03. The element records *"the source from which the repository directly acquired
the materials being described, as well as the date of acquisition, the method of
acquisition, and other relevant information."* Rule **5.2.3** is explicitly plural:
*"Record the source(s) from which the materials being described were acquired, the date(s)
of acquisition, and the method of acquisition."* And the standard's own worked examples
carry several sources **inside one prose note**, not as rows:

- *"Received from Charles Edward Eaton, Chapel Hill, N.C., in a number of installments
  beginning in 1977."*
- *"Gifts, 1962-1963."*
- *"Gift and purchase, 1996 (G10669, R13821)."*
- *"Donor no. 6933."*

with the multi-source cases phrased *"gifts in 1941 and 1953"* and *"added in February and
September 1994."*

**This is a direct contradiction of the question's implied premise.** The single most
authoritative standard for describing a thing that came from more than one place answers
with **one free-text element, written in the plural** — not a repeatable list, not rows,
not a control. ISAD(G), which DACS implements for the US, is structured the same way (a
flat set of named narrative elements per level of description).

**4c. Citation styles — one work, several containers.** MLA 9's **container** model is the
citation world's own answer to "this one thing reached me through more than one place": a
work sits in a container (a journal, a website, a database), and where it reached the reader
through a second layer, MLA 9 provides for a **second container** appended to the entry —
one entry, one work, a chain of locations, never two entries. (Surveyed via multiple
library guides to MLA 9's core elements, e.g.
[Otis College — Core Elements](https://otis.libguides.com/mla_citations/core_elements) and
[Camosun — Understanding Containers](https://camosun.libguides.com/c.php?g=663851&p=4665534),
2026-09-03; **confidence: medium-high** — these are library guides restating MLA, not the
MLA Handbook itself, which is not freely fetchable. Do not quote a specific MLA sentence
from this entry.)

**Verdict for §4: MIXED, and the mix is the finding.** The *machine-readable* standards
(Dublin Core) repeat the element; the *human-narrative* standards (DACS, ISAD(G)) keep one
element and pluralise the prose; the *citation* standards keep one entry and chain the
locations inside it. **None of the three shards the item into several records, and only one
of the three uses a repeatable control.**

---

## 5. Where the source sits relative to the long body — the owner's "below, not above"

The owner's report is that a Material's **Source** belongs *below* its text box, not above
it. This is the one part of the pass with a **clean, spec-level confirmation**.

**5a. HTML itself requires attribution OUTSIDE the quoted body, and its own worked example
puts it AFTER.** MDN's `<blockquote>` reference, fetched
[developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/blockquote](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/blockquote),
2026-09-03, states, of the HTML specification: *"attribution for the quotation, if any, must
be placed outside the `<blockquote>` element."* MDN's own example is unambiguous about
which side of it:

```html
<blockquote cite="https://www.huxley.net/bnw/four.html">
  <p>Words can be like X-rays, if you use them properly…</p>
</blockquote>
<p>—Aldous Huxley, <cite>Brave New World</cite></p>
```

The quoted body is inside; the attribution — with the source's title in `<cite>` — is a
sibling **after** the closing tag. The machine-readable pointer (`cite="…"`, a URL) rides on
the block itself and is not rendered; the **human-readable** source line renders **below**.

**5b. Every major citation style puts the citation after the block quote, not before it.**
Fetched [scribbr.com/working-with-sources/block-quote/](https://www.scribbr.com/working-with-sources/block-quote/),
2026-09-03: *"the parenthetical citation comes after the period at the end of a block
quote"* — for both APA and MLA, on the same line, after the final punctuation, with no
period following. The page's cross-style block-quote thresholds, transcribed as given:
**Harvard 30 words · APA 40 words · MLA four lines of prose (three of poetry) · Chicago 100
words · IEEE three lines**, with APA and MLA indenting the block **0.5 inches from the
left** and block quotes *"not enclosed in quotation marks"*. (Scribbr is a secondary source
restating the style manuals; APA's own page could not be fetched this pass — apastyle.org
returned an Incapsula challenge, recorded honestly. **Confidence: high on the placement
claim** — it is consistent across every style listed and matches MDN's independent
spec-level statement — **medium on the exact thresholds**, which should be re-verified
against a manual if a decision turns on a specific number.)

**5c. So the convention splits by SURFACE KIND, and that is the useful rule.** Nothing found
in this pass contradicts either half:

- **In a FORM**, a label-above-field stack is standard, and identifying fields lead (this is
  what the studio's Material field stack currently is: Title · Source · body ·
  Sourcing facts · Passage links, `MaterialReader.tsx:588-640`).
- **In a READING surface presenting someone else's words**, the attribution follows the
  quoted body — HTML's spec, MDN's example, and every citation style agree.

A Material is the second kind wearing the first kind's clothes: it holds *someone else's
long text*, pasted whole (`MaterialBody`'s placeholder is literally *"Paste the research
document here…"*), and the fields around it are a record about that text. **The owner's
"the source belongs below the text box" is the reading-surface convention, correctly
identified, and it is the better match for what this surface actually is.** Title stays on
top — it names the thing, and MDN's example still puts the *work's* name in the trailing
attribution line, so both are precedented; a citation/URL specifically has no precedent for
sitting above the words it attributes.

**5d. Where the OTHER metadata goes — the rest of the record.** Two already-verified corpus
findings apply without re-buying them: a docked properties surface is **stacked collapsible
groups keyed to a selection** (`inspector-and-properties-panels.md`, After Effects
Properties / Premiere Effect Controls / Figma Design panel, 2026-08-22), and Scrivener's own
answer (§3b above) puts the *pointers* (Bookmarks) in the **Inspector** and the *content*
in the editor. Both point the same way: the long body is the primary surface, and the
record about it is secondary chrome — grouped, collapsible, and out of the reading column's
way, not a form the reader must scroll past to reach the text.

---

## 6. Density, measure and padding in a reading surface — what this pass ADDS to the corpus's MIXED verdict

The corpus (`research-materials-and-reference-readers.md` §5) already settled the shape of
this answer on 2026-08-21: a cap is defensible, **rigidity is the defect**, and the fix is a
control. This pass does not re-open that; it adds three things.

**6a. There is a NORMATIVE ceiling, and it is 80 characters — and the standard itself
frames it as an adjustable mechanism.** Fetched
[W3C — Understanding SC 1.4.8: Visual Presentation](https://www.w3.org/WAI/WCAG21/Understanding/visual-presentation.html),
2026-09-03. **Level AAA.** The criterion requires *"a mechanism"* to achieve, among others:

- *"Width is no more than 80 characters or glyphs (40 if CJK)."*
- *"Line spacing (leading) is at least space-and-a-half within paragraphs, and paragraph
  spacing is at least 1.5 times larger than the line spacing."*
- *"Text is not justified (aligned to both the left and the right margins)."*

The Intent section's reason, quoted: readers with reading or vision disabilities *"have
trouble keeping their place and following the flow of text. Having a narrow block of text
makes it easier for them to continue on to the next line in a block"*; and full
justification *"can cause 'rivers of white' space to run down the page making reading
difficult and in some cases impossible."* **The load-bearing word is "mechanism"** — WCAG
asks that the reader be able to GET to ≤80 characters, not that the author hard-cap
everything at it. That is the same conclusion the corpus reached from Firefox and Notion,
now with a standards-body framing behind it, and it means a **width control satisfies the
standard better than a fixed cap does.**

**6b. Firefox Reader View's control set has GROWN since the corpus checked it, and is worth
re-citing as the model.** Fetched
[Mozilla Support — Firefox Reader View](https://support.mozilla.org/en-US/kb/firefox-reader-view-clutter-free-web-pages),
2026-09-03. Today's documented controls: **Text Size** (*"Click the − or + buttons to
decrease or increase the text size"*), **Font Style** (Serif / Sans-serif / Monospace, in
Light / Regular / Bold), **content width and line spacing** (*"to make the text more
comfortable to read"*), and under **Advanced Options** *"character spacing, word spacing and
text alignment"*; themes Auto / Light / Dark / Sepia / Contrast / Gray plus custom.
**Honest note:** this page does **not** state the numeric 440–1420px range the corpus
recorded on 2026-08-21 — the range is not restated in current documentation, so it stays at
its original 2026-08-21 confidence and should not be re-quoted as re-verified. What IS
re-verified, and stronger than before, is that the flagship long-form reading surface
offers **content width AND line spacing AND alignment** as reader controls.

**6c. Measured against the studio's own code, the owner's "too much margin" is the CAP, not
the PADDING — and naming which one matters.** `.mr-view` (`materials.css:29-47`) states
`padding-inline: var(--w-space-8)` = **32px** (token scale, `packages/ui/src/tokens/warraq.css:13-21`:
4 · 8 · 12 · 16 · 24 · 32 · 48 · 64) and then `.mr-view > * { inline-size: min(100%, 70ch);
margin-inline: auto }`. On a wide stage the 32px padding is a rounding error next to the
auto margins the **70ch cap** creates — a ~1400px stage leaves the column at roughly half
the available width, and *all* of the rest is the cap's centring margin, not padding. In the
**pane** mount it is the reverse: `.mr-pane` is `flex: 0 1 var(--ed-beside-w, 26rem)` with
`padding: var(--w-space-4)` = **16px** and **no 70ch cap at all** (the cap is `.mr-view`-only),
so at the pane's 18rem floor the padding really is 32 of ~288 usable pixels.
**Two different surfaces, two different causes, one owner sentence** — a fix aimed at the
wrong one will not be felt. Confidence: high (read directly off the stylesheet, 2026-09-03);
not measured in a running browser this pass.

---

## 7. What contradicts the premise — recorded honestly, not smoothed over

Three findings cut against the question as posed. They are the most useful part of the pass.

**7a. "Metadata goes below the body" is NOT universal — Obsidian puts it firmly on top, and
ships a Hidden setting instead.** Fetched [Obsidian Help — Properties](https://obsidian.md/help/properties),
2026-09-03. Properties render *"at the top of the note"*; the setting
**Settings → Editor → Properties in document** offers exactly three values — **Visible**
(*"(default) – displays properties at the top of the note, if there are any"*), **Hidden**
(*"properties remain accessible via the sidebar"*), and **Source** (raw YAML). So the
closest note-taking analogue to a Material solves "metadata is in the way of my long text"
**not by moving the metadata below the body, but by letting the reader hide it entirely and
reach it from the sidebar.** That is a third option the owner's report does not consider,
and it is shipped by a tool in exactly this genre. It does not refute §5 — attribution *of a
quotation* still follows the quotation everywhere — but it does refute any claim that
"metadata below the body" is the one convention.

**7b. Obsidian also ships a multi-value property type, and it is a plain LIST.** Same page:
the property types are **Text, List, Number, Checkbox, Date, Date & time, Tags**, and a
**List** *"contains multiple values. Each value in a list appears on its own line, preceded
by a hyphen (-) and a space"* — the documented example being a `cast:` list of names. So the
multi-value question has a genuinely simple, shipped answer in this genre: **make the field's
TYPE a list**, rather than adding a second field or a bespoke control. This is the cheapest
precedent found in the whole pass and the one most easily missed by reaching straight for
GOV.UK's "Add another".

**7c. The most authoritative standard for "it came from more than one place" does NOT use a
list at all.** §4b: DACS rule 5.2.3 pluralises a single narrative element — *"gifts in 1941
and 1953"* — because a real acquisition history is a sentence, not rows. If a Material's
several sources are genuinely *one provenance told once* ("the transcript, checked against
the published report"), the standards say a sentence beats a list. If they are genuinely
*separate things you can open*, every software precedent says rows-that-point (§2, §3).
**The question "is this one story or several pointers?" decides the control, and nothing in
this pass decides it for the studio.**

**7d. A genuine gap, flagged rather than forced.** No tool surveyed ships a repeatable
*citation-or-URL text field on a research note*. The nearest neighbours all attach
**pointers to other records** (Zotero attachments/Related, Scrivener Bookmarks, Notion
relations) — which the studio's `MaterialItem` cannot do today, because a Material's
`source` is a plain string with no target and Materials do not relate to one another. So
copying any of those shapes wholesale imports a data model the studio does not have. The
honest options are the Obsidian **List** (§7b), the GOV.UK **Add another** stack (§1), or
the DACS **plural sentence** (§7c) — in ascending order of ceremony and descending order of
structure.

---

## Found along the way

- **Zotero's `Shift-Enter/Return` on a creator row adds the next row without leaving the
  keyboard** ([adding_items_to_zotero](https://www.zotero.org/support/adding_items_to_zotero),
  2026-09-03). No design system surveyed mentions a keyboard shortcut for "add another row";
  the reference tool with the most repeated-row traffic invented one. Worth citing anywhere
  the studio adds a repeatable row.
- **Zotero relations are automatically reciprocal but explicitly not transitive** — *"when
  you relate item A to B, B will be automatically related to A"*, while A→B and B→C does not
  imply A→C ([related](https://www.zotero.org/support/related), 2026-09-03). If the studio
  ever relates Materials to each other, reciprocity is the precedented default and
  transitivity is precedented as OFF.
- **The MoJ "Add another" page carries a zoom-accessibility reason for a control's
  POSITION** — *"do not change the button position, as this may make it harder for zoom
  users"* ([MoJ add-another](https://design-patterns.service.justice.gov.uk/components/add-another),
  2026-09-03). A rare published, quotable reason for a placement rule; useful anywhere the
  studio argues about where a per-row control sits.
- **GOV.UK's own scope limit on the pattern** — "add another" is for *"a small amount of
  information, ideally only a few times"*, and there is a separate **"add to a list"**
  pattern for the many-items case. Two named patterns, one boundary, a decision the studio
  will face if Materials ever get many sources each.
- **The GOV.UK Publishing component's no-JavaScript reorder fallback** — *"a set of inputs
  will be shown allowing users to provide an order index for each item"*
  ([publishing add_another](https://components.publishing.service.gov.uk/component-guide/add_another),
  2026-09-03). A shipped, accessible alternative to drag reorder that requires no pointer at
  all; relevant far beyond this question, since the studio has other draggable lists.
- **WCAG 1.4.8's line-spacing and justification clauses** (§6a) travel with its width clause
  and the studio has never cited them: leading ≥1.5, paragraph spacing ≥1.5× the leading,
  and **no full justification** — the last one is a live risk for Arabic body text, where
  justification is traditionally common.
- **Firefox Reader View now exposes character spacing, word spacing and text alignment**
  under Advanced Options (§6b) — beyond anything the corpus recorded; a fuller model for a
  reading-controls popover than the width-only one the corpus previously implied.
- **Dublin Core distinguishes `Source` (*"A related resource from which the described
  resource is derived"*) from `Relation` (*"A related resource"*)**
  ([DCES](https://www.dublincore.org/specifications/dublin-core/dces/), 2026-09-03). The
  studio's single `source` field is doing the work of both today; if it ever splits, these
  are the precedented names and definitions.
- **The "all Dublin Core elements are optional and repeatable" line could NOT be found on
  the DCES specification page itself** (§4a). Commonly attributed, not verifiable there.
  Recorded so a future pass does not spend the same fetch.
- **apastyle.org is behind an Incapsula challenge and could not be fetched** (2026-09-03).
  Any future APA claim needs a different route (Purdue OWL, a university writing centre, or
  the printed manual).
- **Scrivener's Bookmarks preview the selected pointer's CONTENT in the same panel** —
  thumbnails for photos, cover pages for PDFs, a **"Load Web Page"** button for a URL (§3b).
  If the studio ever lists several sources, this is the precedent for what a row does when
  clicked, and it is a real writing tool doing it.

---

## Verdicts

| # | Question | Verdict | Precedent named |
|---|---|---|---|
| 1 | Does any reference tool ship a **repeatable Source field** on one item? | **REFUTED — none does.** Four tools, four different answers, none a second copy of the citation field. | Zotero (single URL/DOI field, §2a); Notion; Scrivener; DEVONthink |
| 2 | What IS the shape when one item rests on several sources? | **A LIST OF CHILD ROWS THAT POINT**, added by picker/menu/drag — the strongest single precedent being **Zotero's child attachments, including "Attach Link to URI…"**, with **Scrivener's Document Bookmarks** the closest match in a writing tool. | Zotero `Add Attachment` → *"Attach Link to URI…"*; Zotero **Related** tab → **Add** → picker → **OK**; Scrivener Inspector **Bookmarks** → **"…"** → *"Add External Bookmark"*, or drag |
| 3 | If it must be a repeated FIELD, what is the exact control? | **CONFIRMED, two converging shapes.** Per-row **`+` / `−` at the row's end** with a menu on the row label (Zotero's Creators); or a **stack of numbered fieldsets, each with "Remove [item] N" at its bottom, and one "Add another [item]" button at the end** (GOV.UK family). | Zotero Creators (`+`/`−`, *"Move Up"* / *"Move Down"*, Shift-Enter); MoJ + GOV.UK Publishing **Add another** |
| 4 | Can a repeated row be **reordered**? | **MIXED, mostly NO.** GOV.UK's pattern page: no reorder. Zotero: yes, but by **menu items** on the row label, **not drag**. Notion: **not documented**. GOV.UK Publishing component: **opt-in** drag (SortableJS) with a no-JS **order index** fallback. **Drag is the minority answer.** | All four cited above |
| 5 | Is the simplest option precedented? | **CONFIRMED and cheapest** — Obsidian ships a **List** property type: multiple values, one per line. Reach for this before a bespoke control. | Obsidian Properties (Text · **List** · Number · Checkbox · Date · Date & time · Tags) |
| 6 | Do the description STANDARDS repeat the source element? | **MIXED, and it contradicts the premise.** Dublin Core repeats the ELEMENT (iterations, per the DCMI Usage Guide). DACS/ISAD(G) keep **one narrative element pluralised in prose** — *"gifts in 1941 and 1953"*. MLA keeps one entry and chains **containers**. | DCMI Usage Guide; DACS 5.2.3; MLA 9 container model (library-guide sourcing, medium-high confidence) |
| 7 | Does the **source belong below the long body**? | **CONFIRMED for attribution, with a named exception.** HTML's spec (via MDN) requires attribution *outside* `<blockquote>` and its worked example places it **after**; APA and MLA put the parenthetical citation **after the final punctuation** of a block quote. The exception: **Obsidian puts properties on top** and offers **Hidden** instead. | MDN `<blockquote>`; Scribbr's cross-style block-quote summary; Obsidian **Properties in document** setting |
| 8 | Reading width in an editable reading surface | **MIXED — unchanged from the corpus, now with a standards ceiling.** WCAG 1.4.8 (AAA) names **80 characters (40 CJK)** and asks for **a mechanism**, not a hard cap; Firefox Reader View ships width, line spacing, character/word spacing and alignment as reader controls. **A width control satisfies the standard; a rigid 70ch does not.** | W3C SC 1.4.8; Firefox Reader View; plus the corpus's existing iA Writer 64/72/80 and Notion Full-width findings |
| 9 | Which "margin" is the owner feeling? | **NAMED, not guessed.** On the full page it is the **70ch cap's auto margins** (`materials.css:44-47`), not the 32px padding; in the pane it is the **16px padding** against an 18rem floor, where no cap exists at all. | Read off `materials.css` and `warraq.css`, 2026-09-03 |
| 10 | Is any of this genuinely novel? | **Partly.** No tool surveyed ships a repeatable citation-text field on a research note, because they all point at RECORDS instead — a data model `MaterialItem.source` (a plain string) does not have. Flagged rather than forced. | — |
