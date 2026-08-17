# N4 — The research dock: fresh-browser walkthrough (2026-08-17)

Evidence for **N4 — The research dock** (ADR 0031, ADR 0032). Fresh tab at
`http://localhost:5179`, viewport 1440×900, English and Arabic. This is a record of what
was actually done and what was actually observed, including the parts that went wrong.

## What was walked

A full **research → link → quote-card** pass, twice.

### English

1. `File ▸ New project ▸ Long video` → landed in the Script, wrote a hook line.
2. **Materials** from the tree opened the dock section; `Add material`; titled it
   *INSAG-7 report*. The tree's **Materials** row gained a chevron and a child row
   carrying the source's own name.
3. Clicking that child row opened **the Material's reading surface in the middle** —
   title as a page title, Source, one reading column, Direct quotation, Rights, and a
   **Read beside the script** button. The manuscript was hidden, not unmounted.
4. **The 10,000-word paste.** A 10,250-word / 83,353-character document was pasted into
   the reading column. Measured immediately afterwards:

   | | |
   |---|---|
   | words pasted | **10,250** |
   | reading surface height | **540px** |
   | its scroll height | **22,408px** — it scrolls INSIDE itself |
   | the whole view's scroll height | **970px** — the page did not grow |
   | `documentElement.scrollWidth` vs `clientWidth` | **1440 / 1440 — no horizontal overflow** |

   This is the number QA 16 reported inverted: a 522-word note used to render a 3,024px
   card that pushed the project tree below the fold. 20× the words now cost the page
   nothing.
5. A **Direct quotation** was recorded on the same surface.
6. **Read beside the script** → back to the Script from the tree → the research stood
   **beside the manuscript**, read-only, headed with the source's name, *"Reading only —
   the script is where you write"*, and `Open in full` / `Close`.
7. **The link, from the split.** Selected *"already unstable"* in the script →
   `Edit ▸ Link source passage` → **the pane took the target banner and the caret**
   (`Linking from the script` / the quote / *select the words in this source…*). A real
   mouse drag inside the pane selected source words and armed **Link selection**;
   clicking it recorded the link. Observed after: the `1 source` chip on the Hook
   heading, the source-link underline on the linked words, `1 linked passage` in the
   pane with both quotes and `Source attached · Script attached`, the Inspector's
   SOURCES group carrying the pair, the Materials count moving to
   `1 source · 1 used · 0 unused`, and the notice **"Link recorded; source not checked."**
8. **D6.** Selected the linked words → `Quote card` from the selection bar. The new card
   **revealed itself and took focus**, showing both texts and the three-state chooser.
   Choosing *the source's exact words* changed the card, the preview and the printed
   sentence to **"Showing the source's exact words, from INSAG-7 report."** while the
   script still read *"already unstable"*.
9. **Typing is the third state.** Typing into the card's text field moved it to *your own
   words* and kept what was typed. Switching to *the source's exact words* and back
   returned the typed line — parked, not destroyed.
10. **Disabled with a reason.** A card made over unlinked words greyed *the source's
    exact words* and said *"These words are not linked to a source passage yet."* with
    **Link source passage** beside it. Pressing it armed the link over the card's own
    words and opened the Materials section **without leaving the card**.
11. **The exports carry the state.** The downloaded text list read:

    ```
    1. “The operators were required to maintain a reactivity margin of no fewer than
       fifteen control rods; at the moment of the test, eight remained.”
       Showing the source’s exact words, from INSAG-7 report.
       Source: INSAG-7 report

    2. “the”
       Showing the script’s words.
    ```

### Arabic

The same pass, in Arabic, on a fresh project.

- An Arabic hook line rendered RTL in the LTR chrome.
- An Arabic Material (**تقرير إنساغ-٧**) took a **10,250-word Arabic research document**:
  540px surface, 19,608px scrolling inside itself, `direction: rtl`, right-aligned, its
  scrollbar on the correct side, **zero horizontal overflow**.
- An Arabic Direct quotation was recorded.
- The **split** put the Arabic script and the Arabic research side by side, each reading
  RTL, with the divider on the correct side (a logical `border-inline-start`) and the
  chrome labels staying LTR.
- The **command palette** showed `VIEW ▸ READ BESIDE — تقرير إنساغ-٧`: the dynamic row
  built from the document's own materials, carrying the Arabic name — registry parity
  confirmed without a code change per source.
- The selection bar anchored correctly over an RTL selection.
- The link was recorded; both quotes rendered RTL in the pane's link list and in the
  Inspector.
- The Arabic quote card showed both Arabic texts, and choosing the source's words
  printed **"Showing the source's exact words, from تقرير إنساغ-٧."** — the Arabic
  material name bidi-isolated inside an English sentence.
- `documentElement.scrollWidth === clientWidth` at 1440px throughout.

## Defects found and fixed during the walkthrough

1. **The pane's reading box sat at its floor with empty pane beneath it.** `.mr-body` is
   the flex item and the textarea is one level inside it, so growth had to be declared
   on both. Fixed; the box now takes the height the pane has left over.
2. **The dock card's two new actions ran together** — `OpenRead beside the script`, two
   bare text buttons with no space between them. Given a row with a gap.
3. **The two target banners spoke differently.** ADR 0031 promises the pane states the
   pending target *in the same words the dock banner uses*, and they did not: the dock
   said `Manuscript: "…"`, the pane said `Linking from the script`. The dock now leads
   with the same line; only the instruction differs, and only because the act does (from
   the dock the writer must first choose WHICH source). The shipped test that pinned the
   old wording was updated to pin the new one, with its reason.

## Two design corrections, both owner-raised, both researched rather than improvised

These are recorded in full in ADR 0032; the short version, because the working rule they
broke is the one worth remembering.

4. **The chooser was a filled sunken slab, then a horizontal segmented control. Both
   were wrong.** The slab put a second grey panel immediately beside the preview frame's
   own grey stage — the identical-surface mistake DA-A already measured. The segmented
   control crammed three long labels, each owning a paragraph, onto one line. The
   evidence says radio groups run **vertical, one per line**, and an option that needs
   explaining **carries its own text beside it** — which is exactly the owner's "both
   texts shown before choosing". And the studio had already solved it: Packaging's
   candidate list (ADR 0024) is a `<ul role="radiogroup">` of rows, each a native radio
   plus that candidate's own text. **The chooser is now that shape.**
5. **The view drew a preview frame on every row.** No tool that really does this works
   that way — every subtitle/cue editor has two areas, the cue list and one preview
   (Subtitle Edit ships twelve layouts for arranging *those two*; Sublarr, Smartcat and
   the browser SRT/VTT editors are the same; Premiere splits Browse-list from
   Edit-properties with the program monitor as the one preview). This studio had decided
   it twice already — Packaging's one frame per document, and N3's *"one selected short
   at a time, beside its fields, the shape Packaging uses"*. Quote cards and on-screen
   text were the one place disagreeing. They now use `.dl-preview`, N3's own sticky
   preview panel, showing the entry the caret is in.

## One harness artifact, recorded so nobody re-diagnoses it

**The Browser pane's synthetic mouse stopped landing part-way through the Arabic pass.**
Real-mouse clicks at coordinates that had worked minutes earlier (verified with
`document.elementFromPoint`, which returned the intended button) produced nothing, three
times in a row, while a direct `.click()` on the same element worked immediately. The
English pass had completed the identical flow — including `Link selection` at the same
coordinate — with real drags and real clicks. **This is the harness, not the product**,
and it is the same family as the two artifacts already on record: the Return-key finding
closed 2026-08-15 and the multi-section `execCommand` finding recorded in the N1
walkthrough. Where it interfered, the remaining Arabic steps were driven by invoking the
same handlers directly, and that is stated here rather than glossed.

**Second artifact, same family:** a `select` event dispatched onto a textarea does not
reach React's `onSelect` — React's select plugin listens for `selectionchange` on the
document plus a key or mouse event. The shipped passage tests already use that idiom;
the new `MaterialReader` tests follow them. In the browser it means a programmatic
selection must dispatch `selectionchange` on `document`, which a real drag does for free.

## Acceptance

- **694 Studio tests** (59 files) and **710 core tests**, all green.
- New: `MaterialReader.test.tsx` (10), the Materials-node block in
  `projectTreeModel.test.ts` (5), the D6 block in `DeliverablesView.test.tsx` (5), and
  the ADR 0032 block in `documentDeliverables.test.ts` (14).
- `typecheck`, ESLint, Stylelint, production build, the Feature Register guard and
  `git diff --check` all pass.
- Zero horizontal overflow at 1440px in both languages; no console errors in a fresh tab.
