# N9 walkthrough — One script, many outputs (2026-08-18)

**Status: evidence, not authority.** A fresh-browser run of N9 (ADR 0038) in English and
Arabic, on `http://localhost:5184`, against the built branch. Recorded so nobody
re-derives it, and so the claims in `NOW.md` can be checked against what actually
happened rather than against what was intended.

## Before it

`pnpm -r typecheck` · `pnpm --filter @katib/core test` (**839**) ·
`pnpm --filter @katib/studio test` (**869**) · `pnpm --filter @katib/studio lint`
(ESLint + Stylelint) · `pnpm --filter @katib/studio build` ·
`pnpm run studio:feature-register` · `git diff --check` — all green before the browser
was opened.

New tests: **25** in `packages/core/src/derivedDocument.test.ts`, **10** in
`apps/studio/src/app/newFromScript.test.ts`, **14** in
`apps/studio/src/pages/editor/OneScriptManyOutputs.integration.test.tsx`, **2** added to
`apps/studio/src/shared/persistence/ktbArchive.test.ts`.

## English

1. **The library front door already names the two new Formats** — "Thread · Measured in
   posts" and "Article · Measured in words" beside the three that were there. They are
   ordinary peers (ADR 0007); nothing about File ▸ New changed.
2. **`File ▸ New from Script` is present and GREYED in the library**, beside `Add
   document`, which is greyed there too. Reading the resolved menu confirmed
   `aria-disabled` on the submenu parent rather than a missing row.
3. New Long video project → landed in the Script → wrote four beats (45 words) → selected
   "the reactor" in the hook and pressed **Bold** on the selection bar → ⌘S. One version
   recorded in `katib.versions.v1`.
4. **`File ▸ New from Script`** opened on exactly three rows: **Newsletter · Thread ·
   Article**, in the pack's own order. No Short — that route is `Markers ▸ Make this a
   Short document`, unchanged.
5. **Newsletter** → a new document, `Script — Newsletter`, in the SAME project (the tree's
   Documents count went 1 → 2), landed in, with a notice: *"Started from 'Script'. The
   words are copied — this document is yours now, and the script is untouched."*
   - Seven sections: **Subject (empty) · Dek (empty) · Hook · Context · Payoff beat · CTA
     · P.S. (empty)** — the target's own structure, with the script's four beats in its
     repeatable `section` slot and the two placeholders nothing matched still standing.
   - **45 words**, exactly the script's count: the empty placeholders add none.
   - **The bold survived** — "the reactor" is still bold in the copy.
6. **The lineage line** drew at the top of the page, above the writing:
   *"Made from 'Script', as it was saved on 8/18/2026, 2:31:27 PM. It has not been saved
   since."* with **Open it** and **How this works**. No comparison button, correctly:
   there was nothing yet to compare.
7. **It is an ordinary document.** Its tree branch holds Sections · Comments · Shorts to
   cut · **Packaging** · **Deliverables** (all seven children) · Cuts · Versions — N8's
   re-homing applying to it with no special case.
8. **The stale state.** Back to the Script → added a sentence to Context → ⌘S → back to the
   Newsletter. The line became *"… It has been saved once since. Nothing here changes
   unless you change it."* and gained **See what changed there**.
9. **The jump.** Pressing it opened the SCRIPT with the read-only comparison lens already
   up on the two saves — `A 8/18/2026, 2:31:27 PM → B 8/18/2026, 2:32:33 PM` — with the
   added sentence underlined as an addition. Nothing was written to either document.
10. **The tree's right-click.** Right-clicking the Script row raised a **Document** menu:
    **Newsletter · Thread · Article**, a rule, then **Duplicate ⌘D** — the File menu's own
    submenu, resolved live.
11. **Thread** from that menu → `Script — Thread`, four sections: **Hook** (matched by
    role, no role qualifier because the title already says it) · **Context** *(Point)* ·
    **Payoff beat** *(Point)* · **CTA** *(Closing post)*. The status bar read
    **"49 words · 4 posts"** — the reserved `posts` unit, spent for the first time.

## Arabic

12. New Long video project → wrote four Arabic beats → renamed the document
    **لماذا انفجرت تشيرنوبل** → ⌘S.
13. **Newsletter** → `لماذا انفجرت تشيرنوبل — Newsletter`, RTL body inside the LTR chrome,
    33 words, the same seven-section shape, and the lineage line reading
    *"Made from 'لماذا انفجرت تشيرنوبل', as it was saved on 8/18/2026, 2:34:23 PM. It has
    not been saved since."* — the Arabic name bidi-isolated inside the English sentence,
    with the comma and the date staying where they belong.
14. **Thread** → `لماذا انفجرت تشيرنوبل — Thread`, four sections, hook and CTA matched by
    role, **"33 words · 4 posts"**, every body RTL.
15. **Hand off sees them.** `File ▸ Hand off` on the Arabic job listed **all three**
    documents under "Which documents", all ticked, and **"Make the folder"** was enabled
    with no refusal in the report — the Format↔set gate (ADR 0021) passes because both new
    Formats declare `publish.long-video`.
16. **Widths.** Zero horizontal document overflow at **1440px** (`scrollWidth === 1440`)
    and at **700px** (`scrollWidth === 700`); at 700 the lineage line wraps and its
    buttons sit beside it rather than running off.
17. **Reload.** A full navigation to a fresh page brought back all **six** documents by
    name — three English, three Arabic — and reopening the Arabic newsletter restored its
    words and its lineage line unchanged.
18. **No console errors** at any point.

## Findings

- **No defects found.** Every claim above is what the running build did on the first
  attempt.
- **One observation, and it is not N9's.** `File ▸ Hand off` on a job of three documents
  prints its "ticked but has nothing written in it" report line **once per empty
  deliverable per document** — eight or more lines before the folder list. That is N7's
  `FR-U059` report behaving exactly as it was built, multiplied by N8's job scope; nothing
  in N9 changed it. Recorded so it is not re-diagnosed as a repurposing bug.
- **One thing worth knowing about the tree.** A seeded newsletter's outline rows read
  "Hook *Section*", "Context *Section*" — the section's title beside its ROLE in the
  target Format, which is ADR 0026's outline rule working correctly: the beat's role in a
  Newsletter genuinely is "Section". It is not a duplicated label.
- **The testing-tool note from N1 still applies.** The canvas was driven with
  `execCommand('insertText', …)`, **one section per turn**, which is the pattern that
  behaves like a person typing. Synthetic key events do not reach the ProseMirror editor
  through the automation layer; ⌘S was dispatched as a real `keydown` on `.pc-editor` and
  worked.
