# N1 walkthrough — a smooth page, in a real browser (2026-08-17)

**This is evidence, not authority.** It records what was checked live for N1 (ADR 0028),
what passed, and the one thing that was found on the way and is NOT N1's. Authority is
[`NOW.md`](../NOW.md), the roadmap and the ADR.

## Method

- `pnpm --filter @katib/studio exec vite --port 5177`, driven through the in-app browser
  at 1440×900 and 700×900. Every figure below is a computed value read live
  (`getComputedStyle` / `getBoundingClientRect`), not read off a screenshot.
- A "Long video" project, its seeded Script (Hook / Context / Payoff beat / CTA), real
  English prose, one section retitled to Arabic ("الدعوة إلى العمل") with an RTL body, a
  section given the **Sponsor read** role, two comments (one English, one Arabic), one
  exact source-passage link, one on-screen-text anchor, and a Material carrying a
  520-word note.
- Known tool limitation, unchanged from the QA pass: synthetic `key`/`type` actions do not
  reach the ProseMirror editor, so text entry used `document.execCommand('insertText', …)`
  on a real focused contenteditable and real `Range`/`Selection` construction. It matters
  once, at the end.

## What passed

1. **The caret lands in the writing.** Opening a document from the Library:
   `document.activeElement` is the manuscript (`aria-label="Manuscript"`) with the caret in
   the first section's body. Confirmed again after a full reload and reopen.
2. **Clicking the page is clicking the writing.** A real click in the gap between Hook and
   Context put the caret at the END of Hook's body paragraph (offset 126 of 126) and took
   focus. A real click in the empty page under the last section — outside the editor
   element entirely — put the caret in the last section. Both were `<body>` and nothing
   before N1.
3. **A new section shows itself.** "Add section" took the section count 4→5, put the caret
   inside the new section's heading, and ran the 1,400ms jump-pulse on it
   (`getAnimations()` → one running animation, duration 1400).
4. **The selection bar.** Over a valid one-section selection: three enabled actions. Over a
   selection crossing a section break: the bar SHOWS, all three actions `disabled`, and the
   sentence "These need words inside one section — this selection crosses a section break."
   Before N1 it drew nothing at all.
5. **The comment tint.** A new comment's decoration computes to
   `background-color: color(srgb 0.541176 0.368627 0 / 0.16)` with
   `text-decoration-line: none` — the amber tint, and no wavy underline anywhere.
6. **Three anchored voices, told apart.** On one page at once: the comment tint (fill, no
   underline), the source-passage endpoint as a **solid** underline in `rgb(46, 90, 168)`
   with no fill, and the screen-note anchor as a **dotted** underline in `rgb(107, 92, 168)`.
   The screen-note anchor drew *nothing* before N1.
7. **The find-vs-source collision is closed.** Searching for a phrase inside the linked
   passage produced one span carrying `pc-source-passage pc-find-hit pc-find-current`, and
   it rendered the find voice — the accent tint plus `inset 0 0 0 1px rgb(162, 59, 36)` —
   with `text-decoration-line: none`. The "you are here" ring survives; before N1 the
   source rule won by declaration order and the ring disappeared.
8. **View ▸ Marks.** The submenu renders **All · None · ✓ Comments · ✓ Source links ·
   ✓ Screen-note anchors**. Turning Comments off removed the tint from the page while the
   Inspector still read "Open · Attached" with the comment's quote and text; All put it
   back.
9. **View ▸ Editor width.** Standard 672px column / 608px paragraph (unchanged), Wide
   864 / 800, Full 871 / 807 — zero horizontal overflow at each. The choice survived a
   reload (`katib.editor.editorWidth`), and a saved layout carries it.
10. **The section title.** `.pc-heading-text` computes to 18px (was 22px), still the
    display serif at semibold beside an 18px regular reading face.
11. **The role marker.** Pressing "SPONSOR READ" in the canvas selected that section,
    opened Properties ▸ Inspector, and put keyboard focus on
    `#ed-insp-role-<id>` with value `sponsor`. The event was prevented, so the caret stayed
    where it was.
12. **The Materials note field.** A 520-word note whose content is 5,465px tall renders in
    a 288px box with `overflow-y: auto`. QA 16's 3,024px card is gone.
13. **Arabic.** The Arabic section title and body compute `direction: rtl`; the Arabic
    comment tint draws over the Arabic run; the selection bar centres on an RTL selection
    (bar centre 909px, selection centre 909px); the LTR role marker sits beside the RTL
    heading without collision. **Zero horizontal overflow at 1440px and at 700px.**
14. **Save and reload.** ⌘S saved; a reload and reopen restored every heading including the
    Arabic one, both comments, the source link and the screen-note anchor, all still drawn.
15. **A fresh tab: zero console errors.**

## One finding, and it is NOT N1's

**A section title can be lost when several canvas edits land in ONE JavaScript turn.**

- **What was seen:** driving the canvas with `execCommand('insertText', …)` into two or
  three DIFFERENT sections inside a single `javascript_tool` call, then clicking "Add
  section", left one other section reading "Untitled section" — in the provider's document
  and on the page. The section that lost its title was the first one written to in that
  turn; its body text survived.
- **It is not N1's.** The same steps reproduce identically on the **unmodified shipped
  build** (verified by stashing every N1 change and repeating the sequence), so nothing in
  this phase caused it.
- **It needs the harness to reproduce.** Adding a section after a single edit is clean; so
  is adding one after three edits made in three separate turns — the pattern a person
  actually produces. It took two `execCommand` edits into different sections inside one
  turn, which a writer cannot do at a keyboard. That is the same shape as the Return-key
  finding closed on 2026-08-15: a testing-tool artifact until a person sees it.
- **What was done about it:** the ordinary path is now pinned by a test —
  `SmoothPage.integration.test.tsx` › "adds a section without disturbing another section's
  title" edits every section's body and then adds one, asserting every title and body
  survives. It passes. The observation is recorded here so the next session does not
  re-diagnose it from scratch, and so a human who ever sees it in real typing has the exact
  repro and the note that the provider path itself is clean.

## Two things fixed during the walkthrough

Both were the same mistake made twice, and both were found because the browser disagreed
with the code: **a `requestAnimationFrame` is a guess about when React has finished.**

- Revealing a new section scrolled and focused nothing, because the rAF ran before the
  canvas had patched the new section into the editor. It now waits for the section to
  appear in the document — a state flag plus an effect, which runs after the canvas's own
  patch effect because the canvas is below the page.
- Pressing the role marker selected the right section but left focus where it was, because
  the rAF ran before the Inspector had re-rendered around it. Same fix, same reason.
