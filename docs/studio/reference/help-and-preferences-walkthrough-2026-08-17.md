# Fresh-browser walkthrough — N6, Help and Preferences (2026-08-17)

**Build:** the N6 working tree (ADR 0034), on `main`, at `http://localhost:5175`.
**Method:** a fresh tab with an empty `katib.preferences`, English and Arabic, at 1280 / 700 / 420px, driven by real clicks where the harness allowed and by direct handler invocation where it did not (recorded per step). The whole pass started from the LIBRARY with no project open, on purpose — that is the person this phase exists for.

Evidence status: this is a **fresh-browser acceptance** pass, and it is the record for `FR-U066` and `FR-U229`. Four defects were found and fixed inside it; each is written up below with what it actually was.

---

## Part A — Help, reached with nothing open

1. **The Help menu carries three real rows.** From the Library: `Help ▸ Command palette ⌘K · Studio help · Open the tutorial project`. N5's labelled placeholder ("Studio help — coming in a later phase") is gone and all three rows are enabled with no document and no project.
2. **Studio help opens as a window over the Library.** `role="dialog"`, `aria-modal="true"`, `aria-label="Studio help"`. Nineteen pages in five groups (Start here · Writing · The pipeline · Deliverables · Keeping your work), the page filling the pane on the right.
3. **Search narrows the list and moves the reader with it.** Typing `chapters` cut nineteen pages to three (The project tree · From an idea to a hand off · Packaging) and moved the open page off "Getting started", which no longer matched, onto the first thing that did. Typing `zzzznotaword` gave the empty state rather than everything. Clearing it restored all nineteen.
4. **A keyword that is not in the page's prose still finds it.** `srt` returned Deliverables and Captions — the word appears nowhere in the captions page's text, because the studio does not make SRT; it is a keyword, since a writer looking for subtitle files will type the thing they cannot have.
5. **Arabic search works, and it is the studio's own matcher.** Typing the Arabic-Indic digits **٥٠٠** found the Packaging page, which holds "Tags — 500 characters". That is `findSearchSpans` folding Arabic/Persian/Western digits — the same Arabic-correct matching Find/Replace and the concordance already give this writer, rather than a naive `includes`.

## Part B — The tutorial project

6. **"Open the tutorial project" makes a real project and lands in it.** The project bar read **Tutorial project**, the promise strip carried the seeded one idea ("You can learn this studio by using it, in about ten minutes.") beside the script's own opening line, and the status bar read `Saved 9:45 PM`.
7. **The tree is a whole Long-video project**, not a reduced one: Brief · Documents ▸ Start here (Video script) ▸ **Sections 5** · Comments · **Shorts to cut 1** · Cuts · Versions · **Materials 1** · Packaging · Deliverables ▸ all seven children. Every section carried its role (Hook · Context · Payoff beat · Context · CTA).
8. **One section is Arabic**, and it rendered RTL inside the LTR chrome: `direction: rtl` on both the heading and the body paragraph, `text-align: start`, **zero horizontal document overflow**.
9. **Nothing is pre-performed.** No comments, no source links, no packaging and no deliverables were seeded — which is deliberate: performing them is the lesson, and doing it for the writer would leave a page of prose.
10. **Nothing marks it as a tutorial.** `File ▸ New project` offers Long video and Blank only; the type is registered and resolvable but hidden, and the seeded document carries no flag of any kind.

## Part C — Preferences

11. **`File ▸ Preferences… ⌘,`**, in its own separator group at the foot of File, **enabled in the Library**. Five categories: General · Editor · Appearance · Shortcuts · Backups.
12. **The pace changed everything that counts, together.** Setting **Speaking = 100** stored `{"speakingWpm":100}` and moved every figure in step:
    - status bar `Speaking ≈ 5 min` → **7 min**, and the Format's own ticker `5 min run` → **7 min run**;
    - the Shorts lens header `1 Short marked · 149 words · 1:33`, with its one clip reading the same **1:33**;
    - the derived chapters `00:00 / 01:51 / 03:24 / 04:57 / 05:51` — and the marked short's chapter gap, 01:51→03:24, is exactly **1:33**.
    The parts, the total and the derived list all agree at the writer's own number.
13. **Ink is a real theme, not a new one.** Appearance ▸ Ink switched the whole studio — menu bar, library, project bar, docks, canvas, status bar and both windows — with the terracotta accent, the depth tokens and the type ladder intact. Zero hardcoded colours exist in the studio's own stylesheets, which is why it works: `packages/ui/base.css` has kept the ink half current through every phase, including N5's four depth tokens.
14. **Shortcuts reads the real registry** — File ▸ Save ⌘S · Duplicate ⌘D · Close ⌘W · Preferences… ⌘, then Edit ▸ Undo/Redo/Find and replace — grouped by menu path, searchable, and it says in words that it shows keys rather than changing them.
15. **Backups states the facts and offers no control:** you save (⌘S, which also records a version) · a crash copy about half a second after you stop typing · reopening offers it back and nothing is restored silently · and, explicitly, no autosave, no backup folder and no frequency, with Scrivener named as the precedent that does not apply here.
16. **Right-click, both ways.** With the default (option C), a real `contextmenu` over a selection in the manuscript opened the studio menu with its five rows. Switching to **"Always the browser's menu"** and repeating: **no studio menu, `preventDefault` not called** (so the browser's own menu with its spelling suggestions appears) — and the selection bar was still there, so "Add comment" is still one click away. Nothing is lost by choosing it.
17. **Reset put everything back honestly.** "Put everything back to the studio's defaults" left `{"rightClick":"selection","theme":"paper"}` — the pace key **deleted rather than stored as 150** — and the status bar returned to `Speaking ≈ 5 min · 5 min run`.
18. **Persistence survives a full reload in a fresh tab:** ink theme and 100 wpm both came back, with the clocks still agreeing.

## Part D — The labels that moved

19. **Packaging is legibly lighter.** The Title field now carries two short lines — "You write it. One line of plain text." and "About 60 characters usually show — an estimate, not a YouTube number." — where it carried three sourced paragraphs. Every removed paragraph is on the Packaging Help page with its published source, reached by the one link in the view's header, **"Where these numbers come from"**, which deep-links straight to that page.
20. **What stayed, stayed for a reason.** The labelled estimates, the live counts, the derivation method under the chapters, "Untimed draft" on the captions header, "A drawing, not the real thing — and never a file" on every preview frame, and the FTC sentence beside "Add a sponsorship line" — that last one because a writer who presses that button and reads nothing could conclude the description IS the disclosure, which is the exact mistake ADR 0024 built the note to prevent.

## Part E — Chrome, keyboard and width

21. **Escape closes, focus is handed back, and Tab is trapped** — asserted live and pinned by `StudioWindow.test.tsx`.
22. **Zero horizontal document overflow at 1280, 700 and 420px**, in both themes, with both windows open. At 420px the two-column inside stacks via a container query: Preferences' rail becomes a horizontally scrolling strip of five, Help's keeps its column at a capped height and scrolls inside it.
23. **No console errors in a fresh tab** at any point in the pass.

---

## The four defects this walkthrough found and fixed

**1 · Two empty states saying the same thing.** The moved held-beats note had been replaced with a new empty-state line — and the Inspector card already had one, so "No held silence here yet…" and "No Held Beats in this Section." sat one above the other. That is the density this phase exists to end, arriving in the fix for it. The new line was removed rather than the old one; `.ed-held-note` is gone and `InspectorTab.test.tsx` now asserts its absence.

**2 · The status bar disagreed with itself.** With a pace set, it read **"Speaking ≈ 7 min"** and **"5 min run"** in one breath: the Two Clocks readout went through the new ladder and the Format's own length ticker still read `activeFormat?.tempoWpm` directly. This is N3's "0 min run" defect one level up, and it is exactly what ADR 0034 promised not to create. Closed by giving the rule one home — `formatClockWpm(format, pace)` in core, which is `clockTempos` read from one more angle rather than a fourth answer — with tests pinning that a read format keeps its READING pace (a speaking pace must not silently re-time a newsletter) and that the ticker and the readout come out equal.

**3 · Help's page list was unreachable at 420px.** The narrow branch set `overflow-y: hidden` for both rails — right for Preferences, which really is one row of five, and wrong for Help, which clipped its list at the third entry with no way to reach the rest. Now capped **and scrolling**; measured after the fix at 192px tall, scrollable, with the pane starting exactly at its bottom edge.

**4 · Focus landed on Close.** The window shell's own comment said "deliberately not the close button" and it took the close button, because Close is first in document order — a window where Enter dismisses the thing you just opened. It now takes the first control inside the BODY (Help's search box, Preferences' category rail), verified live.

A fifth thing was found while fixing the fourth and is worth recording on its own: **the focus trap could not be tested at all.** `focusableWithin` filtered on `offsetParent !== null`, which is a LAYOUT question — correct in a browser, always false in jsdom — so every focus assertion silently had nothing to work with. That is how defect 4 reached a walkthrough instead of a test. It now filters on `closest('[hidden]')`, the semantic question, which is what a collapsed region actually carries and which answers the same in both.

## One harness artifact, recorded rather than glossed

Setting the pace field by dispatching a synthetic `blur` (and by `focus()`/`blur()`) did not reach React's `onBlur`, so the value showed in the field and never committed; a **real click** on another control committed it immediately. Same family as the Return-key finding (2026-08-15), N1's multi-section `execCommand` finding and N4's Arabic-pass mouse finding. Where it interfered the step was driven by a real click, and the steps that were driven by invoking a handler directly are marked as such above.

## One thing this walkthrough did not do

It did not drive the tutorial project's own lesson to completion — selecting a sentence, adding a comment, linking a passage — because those paths are already covered by their own phases' fresh-browser acceptance (ADR 0019, ADR 0020, ADR 0031) and the tutorial performs none of them itself. What was checked is that the project it creates is an ordinary one, which is the claim N6 makes.
