# ADR 0031 — Reading beside the script

- **Status:** Accepted. Superseded in part by **ADR 0040** (2026-08-19), which replaces two clauses of this file: the one-material budget for the companion pane, and its "reading is not editing" rule for that pane. Everything else stands, including the Centre's limit of one companion pane and the selection seam ADR 0020 reads. _(Supersession written back 2026-09-11, ADR 0221 rule 2.)_ Its pane rule is revised by ADR 0244 point 3 (2026-09-26): the pane stays with its document. Superseded in part by ADR 0250 (2026-09-27): the Skim lens it names is now the Outline.
- **Date:** 2026-08-17
- **Phase:** N4 of the next build sequence (`roadmap.md`; `docs/_archive/2026-09-11/next-phases-proposal-2026-08-17.md`, archived 2026-09-11 §N4)
- **Builds on:** ADR 0003 (one continuous editable page), ADR 0004 (honest labelled values), ADR 0008 (complements ship together), ADR 0013 (the five containers and their budgets — **this ADR extends §2 deliberately**), ADR 0011 (explicit save; no autosave), ADR 0019 (the durable range substrate), ADR 0020 (exact Material-passage links), ADR 0023 (the project tree and its two click behaviours), ADR 0028 (the smooth-page contract and the marks ladder), ADR 0029 (one project is one video's job)
- **Supersedes:** nothing. It **narrowly extends** ADR 0013 §2's Centre definition, which is written out in full below so the extension is a decision and not a drift. No persistence model, no undo route and no other container changes.

## Why this needed an ADR

The gap analysis wrote the objection down before anything was built, and it is the
reason this phase could not simply be coded:

> **ADR 0013 — Centre is "Manuscript + Lenses", 0 tabs, ≤10 lenses.** A true second
> canvas pane (item 7 / `FR-U008` split editor) is arguably outside "lenses" as
> defined — a lens is a non-destructive way of seeing *the same text*, not an
> independent second surface. A literal split view would need a new ADR to extend the
> Centre container; a widened Materials/Navigator panel (already a legal container) is
> the lower-risk path to the same need.
> — `reference/register-gap-analysis-2026-08-17.md` §3

The objection is correct on both counts, and this ADR answers it rather than routing
around it. The lower-risk path — a wider Navigator panel — was weighed and rejected:
R1's evidence is not that writers want a bigger sidebar, it is that **every tool that
solves this problem puts the research and the draft in two panes of the editor itself**,
because a sidebar column is sized for a list and a research document is sized for a
page. Widening the dock would have produced a 10,000-word document in a 232px column,
which is QA finding 16's defect with a bigger number on it.

## Part 1 — the Centre's definition, extended

ADR 0013 §2 said:

> **Centre — Manuscript + Lenses** (0 tabs, ≤10 lenses under View ▸ Lenses):
> non-destructive ways of seeing/writing the same text (Focus, Skim, later
> Coverage/Typeset/Bilingual…). The stage carries writing only — no badges, no
> permanent toggles beyond the lens chips (mirrors of menu state).

It now reads:

> **Centre — Manuscript + Lenses + at most ONE read-only companion pane**
> (0 tabs, ≤10 lenses under View ▸ Lenses, ≤1 companion pane under View ▸ Read
> beside). The lenses are unchanged: non-destructive ways of seeing/writing the same
> text. The companion pane shows **different** text, read-only, beside the manuscript;
> the manuscript remains the only editable canvas. The manuscript half carries writing
> only — no badges, no permanent toggles beyond the lens chips. The companion pane
> owns its own header, exactly as a Navigator section does.

**Three budgets, and they are hard.** Zero tabs (unchanged — both panes are visible at
once, which is the entire point). Ten lenses (unchanged — nothing here is a lens).
**One** companion pane. A second companion pane, a pane-of-panes, or a general
multi-pane arrangement needs another ADR; `FR-U008` is claimed at exactly this width
and no wider.

## Part 2 — a split pane is not a lens, and this is why it matters

Saying it plainly, because the whole extension rests on it: **a lens is a
non-destructive way of seeing THE SAME text. A companion pane shows DIFFERENT text.**

That is not a quibble about vocabulary. The lens budget exists to stop the Centre
growing modes, and every rule the studio attaches to a lens follows from sameness:

- Lenses are **exclusive** — showing Skim hides Reels, because two ways of seeing one
  text cannot both be the way you are seeing it. A companion pane is the opposite: it
  is on screen **with** the manuscript, and would be pointless otherwise.
- A lens is a **View-menu toggle over the open document**; it has no subject to choose.
  A companion pane always has a subject — *which* research is beside me — and that
  subject is a record the writer picks.
- A lens **may replace the writing surface** (the comparison lens does). A companion
  pane may never: if it could, the writer would lose the page they are writing on,
  which is what ADR 0003 exists to prevent.

If a split pane were filed as a lens, all three of those rules would have to be
weakened for every existing lens. Filing it as its own thing costs one budgeted slot
and leaves the lens family exactly as it was.

**It is not a tab either.** N2 settled the rule that decides between the two families:
tabs are for **substitutes**, stacked/split arrangements are for **complements** (VS
Code's Explorer views, Ulysses' Library, Premiere's stacked docks). The script and the
research a writer is holding in their head while writing it are complements — wanting
one in place of the other is not the need R1 documents.

## Part 3 — what is built

### 3a. A Material gets a real reading surface

A Material's body stops being only a field in a list. It gains a **full view in the
Centre**, opened from its own row in the project tree under **Materials** — an ADR 0023
primary row, which goes somewhere. The view is one reading column at the manuscript's
own measure, with the record's other fields around it: **Title · Source · Notes ·
Direct quotation (`FR-U166`) · Rights (`FR-U250`)**, each with the same label it already
carries in the dock, each `dir="auto"` so an Arabic source reads RTL inside the LTR
chrome.

**Pasting is enough** (R1: "paste-in is enough, import can follow"). No importer, no
file picker, no fetcher, no clipper. A 10,000-word document arrives the way the owner's
own research arrives — pasted — and the surface holds it.

**The substrate does not change, and that is deliberate.** R1's own smallest
conventional design is *"the content model does not change, only how much of it is
shown at once"*. The body is still a plain string in `MaterialItem.body`, still edited
through the one `onEditMaterial` route, still on the provider's one undo ledger. What
changes is the **shape and the size** of the surface it is shown in: a page-height
scrolling column instead of a card field, with the studio's `w-prose` reading type. It
is deliberately still a `<textarea>` rather than a new text engine, for a reason that
belongs in Part 4.

### 3b. The companion pane

**View ▸ Read beside** opens one Material read-only in the Centre, beside the
manuscript. It is Scrivener's `View ▸ Editor Layout ▸ Split` and Ulysses' Split View /
Second Editor, at the narrowest width that serves R1's documented need. Word's
`View ▸ View Side by Side` is the generic form of the same idea and supplies the menu
wording.

- **Read-only means read-only.** The pane's body cannot be typed into. The manuscript
  is the only editable canvas, so ADR 0003's one-continuous-page rule is untouched and
  there is never a question of which caret ⌘Z belongs to.
- **The manuscript keeps its own everything.** Its lens, its find bar, its marks, its
  editor width and its caret are unchanged when the pane opens or closes; the pane
  takes width from the stage, not state from the writing.
- **Selection works, because that is what it is for.** The pane's text can be
  selected — that is how a link is completed (Part 4).
- **Three visible ways in, one command.** The View menu, the command palette, and a
  **Read beside** button on the Material's own reading view and on its card in the dock.
  This is the recorded comment-discoverability lesson applied before the fact rather
  than after it (NOW, 2026-08-15): a capability whose only entry is a menu is a
  capability the owner could not find.

### 3c. What the pane holds, and what it does not

**One Material.** The proposal's §N4 line allowed "a Material (or another document
read-only)"; the second half is **deliberately not built**, and this is a decision, not
an omission. ADR 0029 settled that a project holds exactly one Script, so "another
document" means a Short or a newsletter version — reading one of those beside the
script is a real want, but it is not the want R1 researched, not the want QA 16
reported, and not the want the linking commands serve. It is named here so it cannot be
assumed shipped, and it needs no new ADR to arrive later: the pane's budget of one
already covers it.

**Not built, each for its own reason:**

- **Synchronous scrolling** (Word's companion toggle to View Side by Side). It is
  meaningful for two drafts of one document and meaningless for a script beside a
  research paper, which have no shared positions to keep in step.
- **A second editable canvas.** That is the whole of what "read-only" refuses.
- **Copyholders / Quick Reference windows** (Scrivener's third and fourth answers to
  this need). Both are extra windows; the studio has no window state and ADR 0013's
  menu skeleton deliberately has no Window menu.
- **Anything that follows the caret.** No auto-revealing the linked Material when the
  caret enters a linked passage. Figma tested full auto-reveal and rejected it and
  Scrivener refuses it, which is the same evidence ADR 0023 used to damp the tree's
  own auto-reveal. What is beside you is what you put there.
- **Live transclusion of a research excerpt into the script (`FR-U094`).** Reading
  beside is not pulling in. That row's substance is untouched and its disposition
  does not move.

**The pane's state is session state, not layout.** It is not persisted and it is not
carried in a saved layout, for a concrete reason: which Material is showing is a
document-scoped id, and the layout is studio-wide — a saved layout naming a Material
would restore a pointer into a document it may not be opened next to. So the pane
**closes when the open document changes**, which is the same rule that already clears
the pending passage target. This follows ADR 0028's posture for View ▸ Marks (session
state, stated with its reason) rather than the editor width's (persisted with the
layout), and a later phase may revisit it with its own ADR.

## Part 4 — linking stays exactly what ADR 0020 shipped

The phase adds **no linking mechanism**. ADR 0020's route is unchanged in every part:
a valid manuscript body selection starts `Link source passage` through the command
registry; a valid selection in one Material's own text completes it; both endpoints are
durable ranges that detach independently; nothing infers, matches or checks anything.

What N4 adds is that the completion selection can now be made **in the companion pane**
as well as in the dock card — one more surface for the same act. Two things make that a
small change rather than a delicate one:

1. **The reading surface is the same control the dock uses.** It is a `<textarea>`
   (read-only in the pane), so a selection is `selectionStart`/`selectionEnd` into the
   very string the anchor is measured against, guarded by the same `graphemeBoundaries`
   check. Rendering the body as prose nodes and mapping DOM ranges back to UTF-16
   offsets would have been a second, subtly different way to measure the same
   selection — exactly the duplication ADR 0025 refused when it kept one anchor
   lifecycle for two note kinds. One measurement, one set of ways to get it wrong.
2. **The deterministic focus order the Inspector already practices** (ADR 0019) is
   applied to the new route: invoking `Link source passage` while the pane is open puts
   focus in the pane's text so the writer can select immediately; completing the link
   moves focus to the new link's own row. When the pane is closed the shipped
   behaviour is untouched — the Materials dock section opens and takes the target
   banner, exactly as before.

The pane shows the pending target in the same words the dock banner uses, so a writer
who started the link in one surface is never told two different things. QA finding 16's
observation that the dock banner can be scrolled out of sight is answered by this
without changing the dock: when the pane is where you are reading, the target is in the
pane with you.

**Still out, unchanged from ADR 0020:** cross-panel drag, cross-document links, paste
inference, DOCX, citation formatting, fact checking, AI.

## Part 5 — the one-fact-one-home question, answered rather than dodged

ADR 0013's cross-cutting law says **one fact, one home**, and a Material's body is now
visible in three places: the dock card's Notes field, the reading view, and the
companion pane. That deserves a straight answer.

The rule is about a fact having **one authoritative home** — one record, one owner, one
route by which it changes. That is untouched: there is one `MaterialItem.body` on the
document, one `onEditMaterial` route into it, and one undo ledger over that route. The
three surfaces are one field at three sizes, in the way a section's text is in the
manuscript and in Skim without being two facts.

What the phase does add is a rule about which size goes where, so the sizes cannot
drift back into competing:

- **The dock is a LIST.** Its Notes field stays **bounded** — ADR 0028 capped it at a
  screenful with its own scrollbar, ending QA 16's 3,024px card, and N4 does not
  unbound it. A list row is not a place to read 10,000 words.
- **The reading view is where the length lives.** It is the only surface sized for the
  whole document, and it is where pasting one is comfortable.
- **The companion pane is the reading view, read-only, beside the writing.**

## Consequences

- `FR-U008` moves to `shipped`, **bounded to what was built**: one read-only companion
  pane holding one Material beside the manuscript, opened by an explicit command,
  session-scoped, with the manuscript the only editable canvas. Not a general split
  editor, not two documents, not synchronous scrolling, not a second caret.
- ADR 0013 §2 now has one more budgeted slot, counted in review like the others.
- The Materials root node in the project tree becomes expandable, with one primary row
  per Material. Clicking the **Materials** row itself still opens the dock section,
  unchanged (ADR 0023: a primary row goes somewhere, and this one still goes there).
- Nothing about persistence, `.ktb`, Cuts, History, Duplicate/Trash/Move or export
  changes. The reading surface reads and writes the same field the dock card does, so
  every one of those paths carries it already.
- `FR-U173` (corpus memory panel beside the draft) and `FR-U094` (live transcluded
  snippets) are **not** served by this and their dispositions do not move; the register
  carries a dated note saying which part of each is now answered and which is not.
