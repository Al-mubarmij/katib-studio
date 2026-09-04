# View headers and standing explainers

**Provenance:** the model that wrote this entry was not recorded — it predates the provenance rule (ADR 0159, 2026-09-03).

**Index summary (moved from INDEX.md on 2026-09-03):** every deliverables page prints title + "For {document}" + a "How this works" link + a permanent blurb paragraph, flagged as noise by the owner's test pass ("For Start here", "this bullshit"). **CONFIRMED, consistently, across VS Code (its own published Panel UX guideline: title plus a toolbar, nothing else — corroborated by `viewsContainers`' required-title rule already in this corpus), Google Docs' Comments panel, Notion, Scrivener's Inspector and Premiere/Resolve (reused from the export-destinations entry): no tool prints a standing explanatory paragraph under a title** — where explanation exists at all it lives behind a separate, on-demand surface (Help menu, walkthrough, tooltip), never printed by default. **The context-line question is answered the same way**: real tools carry "which parent does this belong to" through a breadcrumb (Notion, conditional on nesting) or the ambient window/tab title, never a generated "For {X}" sentence — extending Apple HIG's own redundant-title-can-be-empty rule (already in `startup-and-project-models.md`) from titles to context lines. Studio-side, every `node.blurb` reaching the shared `Head` component (`DeliverablesView.tsx:133-165`) is pure ADR-0034-destination-2 explanation still rendering in destination-1's permanent slot; the shot-list and captions blurbs each duplicate a SEPARATE paragraph already on the same page (`dl-note`, `norms.untimedNote`); `shortFrame.blurb` is dead pack data with a hardcoded, drifted duplicate actually rendering instead (`DeliverablesView.tsx:1018-1020`); and the studio's own four views (Deliverables/Brief/Packaging/Hand off) use FOUR different "for" phrasings, with Hand off's plain, prefix-free header being the one that happens to already match the trade. Checked 2026-08-21. **Second pass, same date, "The full helper-text census":** on the owner's directive to locate every helper string in the app and tuck it into Help, a complete file:line sweep of every `w-note`/`w-empty`/`blurb`/`title=`/`placeholder=` site across `apps/studio/src` and `packages/packs/src` (176 raw `w-note`/`w-empty` hits, 23 tooltips, 29 placeholders), each classified against ADR 0034 §5's three destinations. **Result: the violation class is small and nameable** — 15 standing-explanation rows, not the ~176 the raw grep count suggests — concentrated in the deliverables blurbs already found above, Brief's second stacked sentence, five Craft-drawer ledes that duplicate the Help "craft" page's own opening line almost verbatim, two Materials field notes that duplicate the Help "research" page's "Direct quotation and Rights" fact, the Deliverables "Editor handoff" page (which this entry's first pass never reached, because it draws its own header instead of using `Head`, and which has NO Help twin at all today), and one Hand-off paragraph about file-naming that also has no Help twin yet. **Zero rows found in the opposite failure mode** (destination-3 empty-state text shown when it shouldn't be) — the studio's `.w-empty` discipline held on every one of ~45 empty states individually checked. Also finds one Help-twin duplication outside prose entirely: `DeliverablesView.tsx:996`'s per-field tooltip on Shorts fields (title/hook/cover line/caption) restates facts the Help "shorts" page already states by name. Ends with a moves-to-Help / collapses-to-empty-state / stays-with-reason verdict as a removal-pass brief, plus the load-bearing class-(a) rows (method lines under derived clocks, per-frame "drawing, never a file" disclaimers, field-level captions) a sweep must not remove. **Extended 2026-08-27 (G12b, build-wave grounding):** a DISTINCT violation class — a plain state-word span sitting beside a toggle whose own label/`aria-pressed` already carries the state. A systematic sweep finds the pattern is NOT widespread (every `aria-pressed` site checked is already icon-only or a correctly-legible menu row); one clean case (`InspectorTab.tsx:883`'s "Marked"/"Not marked") and one mixed case (`:397`'s compound Open/Resolved · Attached/Detached line, where only the first half is redundant) are named for a removal pass. **Extended 2026-08-27 (second live-review batch, row 45, direction 16):** the owner's own blunter ruling ("don't write to me any of this disclaimer or explanatory shit") re-judges this file's own 30-row TABLE plus five register-named captions (the Shorts/Teaser preview disclaimers, the Teaser premiere-pointer line, three `PreviewLens.tsx` overlay captions) as CUT/MOVE/KEEP — nine sites CUT, one SPLIT (keep the value, cut the pointer clause), two MOVED to an existing Help topic, and 26 of the 30 TABLE rows confirmed as genuine value qualifiers that stay. Finds two MORE standing disclaimers the guard's own scanner cannot see (`ScreenNotesView.tsx`'s two `<figcaption>` captions — the scanner only walks `<p>`/`<span>`), and reverses this file's own prior "load-bearing" verdict on `PackagingView.tsx:641`'s drawing-disclaimer, per CLAUDE.md's owner-outranks-records rule. Also quick-confirms the "not set" wording against Morningstar Design System's em-dash convention and general accessibility dash guidance — the plain word already matches the accessibility-preferred shape, no change needed there.

_Checked 2026-08-21. Reuse this before searching the web; add to it — with a new date — when something here is re-verified or extended._

_Context: every deliverables page prints a fixed header block — the node's label as a
title, a "For {document title}" line (which reads absurdly for some titles — the owner
hit "For Start here"), a "How this works" help link, and a standing explainer paragraph
(the pack "blurb") that never goes away. The owner's test pass flagged the block as
noise. ADR 0034 §5 already has a three-destination rule for a printed sentence — kept as
a value-qualifier, moved to Help as explanation, or shown only while a container is
empty — but that rule was written to sort SENTENCES, not to say what a header itself is
FOR. This entry asks the header question directly: what does a real view/page header
carry, so the studio's block can be checked against a convention instead of accreting
another sentence each time something feels missing._

_Adjacent, not repeated: [`view-switchers-and-window-chrome.md`](view-switchers-and-window-chrome.md)
covers where a MODE switcher lives, not what a header prints. [`sub-surfaces-and-the-way-back.md`](sub-surfaces-and-the-way-back.md)
covers the BACK control and the landmark, and records B7h(1)'s separate, narrower defect
(a child deliverable page shows its parent's landmark name) — a different bug from this
entry's "does the header carry a standing paragraph" question. [`startup-and-project-models.md`](startup-and-project-models.md)
already carries Apple's redundant-title-can-be-empty citation, reused and extended below
rather than re-fetched. [`pointing-at-a-fact-that-lives-elsewhere.md`](pointing-at-a-fact-that-lives-elsewhere.md)
already carries the empty-container-copy rule (Carbon; NN/g), extended below to the
header's own PERMANENT paragraph rather than repeated._

## 1. What a real page/panel header actually contains

**Verdict: CONFIRMED, consistently — a header is title plus actions plus (sometimes) one
context device. A standing explanatory PARAGRAPH under the title was not found in any
tool checked.**

- **VS Code panels** (Output, Problems, Terminal, and any extension's own view). VS
  Code's own UX guideline for the Panel component describes only a **title and a
  toolbar**: "options scoped to the currently selected View" — actions and icons, one
  toolbar per view when several are open, none when there is only one. The guidance's
  content covers icon reuse, tooltip wording and avoiding icon overload; it says nothing
  about descriptive text under a title, because there isn't any to describe ([VS Code —
  Panel, UX Guidelines](https://code.visualstudio.com/api/ux-guidelines/panel), fetched
  2026-08-21). This corpus already has the matching REQUIREMENT from the other side —
  VS Code's `viewsContainers` contribution point **requires** a `title` field for a
  toggled panel (cited in `research-materials-and-reference-readers.md:104`) — so the
  two facts together say: **a title is mandatory, a description is absent from the
  guidance entirely.**
- **Google Docs' Comments panel.** Functionally documented (open/close, "For you" vs
  "All comments" tabs, a minimize-to-icons control) but Google's own help article
  describes *behaviour*, not the header's pixel composition, so the exact header layout
  is **not directly citable** from a first-party source in this pass ([Google — Use
  comments, action items & emoji reactions](https://support.google.com/docs/answer/65129?hl=en&co=GENIE.Platform%3DDesktop),
  fetched 2026-08-21, does not describe the header). What IS confirmed, because this
  corpus already found it independently for the studio's own Materials pane: Google
  Docs' "Show all comments" is **one toggle that both opens and closes** the panel — no
  second in-panel close control and, notably, no standing paragraph explaining what a
  comment is (`research-materials-and-reference-readers.md`, citing the same behaviour).
  Treat the "no standing paragraph" half as **observed convention, not vendor-documented**.
- **Notion page headers.** Confirmed by Notion's own terminology, though the exact pixel
  layout is reported by secondary sources rather than fetched directly in this pass: a
  page header is **icon + title + (optional cover) + a breadcrumb trail**, and the
  breadcrumb **only appears when the page has a parent** — "Only pages that have at
  least one parent will display a breadcrumb trail, and top-level pages in the sidebar
  show no breadcrumb" ([NoteForms — Notion glossary: Breadcrumb](https://noteforms.com/notion-glossary/breadcrumb),
  checked 2026-08-21; corroborated independently by a breadcrumb-extension project built
  specifically because Notion's own breadcrumb is the ONLY parent-context device Notion
  ships — [GitHub, felixbrock/notion-breadcrumbs](https://github.com/felixbrock/notion-breadcrumbs),
  checked 2026-08-21). No source found describes Notion printing a sentence like "This
  page belongs to {parent}" — the parent fact is carried by the breadcrumb device, and
  only when nesting exists.
- **Scrivener's Inspector.** The header is a small icon strip (Synopsis/Notes, References,
  Metadata …) with the active pane's content directly below; the Synopsis itself is
  described as "a lot like an index card" holding the writer's own brief description —
  it is a FIELD for the writer to fill, not the app explaining itself
  ([Well-Storied — How to Streamline Your Writing With The Scrivener Inspector](https://www.well-storied.com/blog/how-to-streamline-your-writing-with-the-scrivener-inspector),
  checked 2026-08-21; [Literature & Latte — Get to Know the Scrivener Inspector](https://www.literatureandlatte.com/blog/get-to-know-the-scrivener-inspector),
  checked 2026-08-21). Neither source shows a permanent app-authored paragraph anywhere
  in the Inspector chrome.
- **Premiere Pro / DaVinci Resolve panel headers.** Already checked in this corpus's
  `export-destinations-and-primary-actions.md` for a different question (where the
  export STEP lives); the same pass never turned up a standing explanatory paragraph in
  either tool's header — Premiere's header reads tabs, then project name plus save
  status, then the primary action ([Adobe blog, cited there](https://blog.adobe.com/en/publish/2022/04/12/new-in-premiere-pro-redesigned-import-and-export-integrated-reviews-and-auto-color)).
  Reused here rather than re-fetched.
- **YouTube Studio.** Confirmed only at low resolution: help is delivered as **hover
  tooltips on individual controls** and, more recently, an in-product AI assistant
  ("Ask Studio") rather than as prose under a page title ([context-sensitive help,
  general pattern](https://en.wikipedia.org/wiki/Context-sensitive_help), checked
  2026-08-21; ["Ask Studio" guide](https://support.google.com/youtube/answer/16291691),
  checked 2026-08-21). No source in this pass could confirm the EXACT header composition
  of a specific page like Subtitles or Analytics (title plus what, precisely) — Google's
  help pages document tasks, not layout. **Honest gap, not a negative result**: flagged
  rather than asserted.

**Reading across all six:** nobody found in this pass prints a standing explanatory
paragraph under a page or panel title. Where a tool explains itself at all, it does so
through a SEPARATE, dismissible or on-demand surface (a walkthrough, a tooltip, a help
menu) — never as body text that renders every time the page opens. That absence is the
sharpest and most consistent finding of the pass.

## 2. The context-line question: "For {parent}" or something else

**Verdict: CONFIRMED — where a real tool shows parent/document context on a sub-page at
all, it is a structural device (breadcrumb, tab, or the window/tab title), never a
generated sentence.**

- **Notion**: the breadcrumb trail, described above — clickable, conditional on nesting,
  never prose.
- **Apple's own HIG for navigation bars goes further than "use a breadcrumb"**: if a
  title would be redundant with what is already on screen, Apple's guidance is to leave
  it **empty** rather than print it — its own example is Notes, where a note's first line
  of content already supplies the context a title would restate (already cited in this
  corpus's `startup-and-project-models.md:15`, reused here rather than re-fetched; that
  citation notes honestly that this exact sentence was reported by a search summary
  rather than fetched from Apple's own current HIG page, which renders client-side).
  **This generalizes past titles to context lines**: the same reasoning — don't restate
  what the surrounding chrome already says — is the argument against a generated "For
  {document}" sentence wherever the document's name is already visible elsewhere (a tab,
  a window title, a persistent project bar).
- **Premiere's header bar** (reused from `export-destinations-and-primary-actions.md`)
  states the project's identity **once**, centred in the always-visible header — tabs
  left, project name and save status centre, action right — and does not repeat "For
  {project}" inside the Export tab's own body once the writer has navigated there.
- **The macOS/most-desktop-apps convention**, well-established and not requiring a fresh
  citation: the open document's name lives in the window/tab title, and a panel inside
  that window does not restate it as a sentence — it assumes the title bar already said
  it once.

**No tool found in this pass prints a generated "For {X}" sentence as its context
device.** This appears to be the studio's own invention rather than a convention with a
precedent — worth stating plainly rather than softening, since the search was
specifically for a counter-example and found none.

## 3. Empty-state copy vs. standing copy — extending the existing corpus rule

Already established in this corpus and reused rather than re-argued: **Carbon** states
plainly that an empty state must carry the way onward, not just an explanation ("As a
general rule, don't lead the user into a dead end… include a direct link… Keep words to
a minimum" — [Carbon Design System — Empty states](https://v10.carbondesignsystem.com/patterns/empty-states-pattern/),
already cited in `pointing-at-a-fact-that-lives-elsewhere.md:132`), and **NN/g**'s
first-run empty-state guidance (already cited in `startup-and-project-models.md:67`,
[NN/g — Designing Empty States in Complex Applications](https://www.nngroup.com/articles/empty-state-interface-design/))
is written for the SAME shape of problem this entry is checking: text that explains a
container earns its place only while the container has nothing else to show.

**The extension this pass adds:** both citations are about a container with **no
content**. Neither describes — because neither needs to — a container that already HAS
content and STILL prints a paragraph explaining itself every time it's opened. That
second case is not empty-state design at all; it is exactly the pattern ADR 0034 §5
named and split into three destinations (kept-as-qualifier / moved-to-Help /
empty-state-only). Section 1 above is this pass's evidence that "kept as a standing
paragraph, always" is not one of the trade's three answers — it collapses into "moved to
Help" in every tool checked.

## 4. Help affordances at the panel level

**Verdict: MIXED — a quiet, page-scoped "how this works" link is a real idea (VS Code's
own walkthrough system deep-links to a specific page), but the trade mostly delivers
per-page help through an APP-LEVEL entry point, not a link duplicated onto every panel.**

- **VS Code's walkthroughs** are real, and they DO support opening a specific page
  directly: `workbench.action.openWalkthrough` takes a target id and jumps straight to
  it, and steps inside a walkthrough can carry `command:` links that trigger a specific
  action ([Elio Struyf — Open your VS Code extension walkthrough from a command](https://www.eliostruyf.com/open-vscode-extension-walkthrough-command/),
  checked 2026-08-21). But the ENTRY POINT to that system is the Command Palette's
  `Help: Open Walkthrough…`, or the Getting Started page — not a small link sitting in
  every ordinary panel's header. Output/Problems/Terminal, the panels checked in Section
  1, carry no such link at all.
- **Google's own "?" icon** — the literal quiet help affordance — sits at **app level**,
  top-right, and even then only in some products: Calendar, Drive, Meet and Chat carry
  it; **Docs, Sheets and Slides do not** — those three route help through the ordinary
  **Help menu** instead of a persistent icon ([reported across multiple Google Help
  Community threads on the Docs/Sheets/Slides "?" icon question](https://support.google.com/docs/thread/148923751/keystroke-used-to-question-mark-in-my-language-opens-help-menu-in-macos?hl=en),
  checked 2026-08-21 — a support-forum-level source, not a first-party Google statement,
  flagged accordingly). Either way, the affordance is **one per app**, not one per panel.
- **YouTube Studio** leans on inline tooltips on individual controls plus, more recently,
  an AI assistant — again not a per-panel deep link to a documentation page.

**Reading across these:** the studio's own `HelpLink` ("How this works," one per view,
`apps/studio/src/shared/helpLink.tsx`) is closer in SPIRIT to VS Code's walkthrough deep
link than to anything else found — a named destination page, reachable in one click,
holding the prose that used to sit permanently on the surface — but it is **more
distributed** than the trade's typical shape (one help entry point per app, not one per
panel). That is not a refutation of ADR 0034's design — the studio's own problem
(60+ hardcoded instructional paragraphs with no path to an answer, `0034-help-and-preferences.md:17`)
is more acute than what a Docs panel or a VS Code Output view carries, so a denser
answer is defensible — but it is worth naming as the studio's own extension rather than
a directly precedented pattern.

## Studio-side audit (file:line)

**The shared `Head` component**, `apps/studio/src/pages/editor/deliverables/DeliverablesView.tsx:133-165`:

```
<header className="dl-head">
  <h2 className="w-page-title dl-head__title">{title}</h2>
  <p className="w-meta dl-head__meta">
    For <Bidi>{doc.title || 'Untitled'}</Bidi>
    {helpTopic ? <> <HelpLink topic={helpTopic} /></> : null}
  </p>
  <p className="w-note dl-head__blurb">{blurb}</p>
</header>
```

Four elements, always: title, a generated "For {document title}" sentence, an optional
inline help link folded into that same sentence, and a permanent blurb paragraph
underneath. Every child of Deliverables that uses `Head` — Overview (`:198-202`), Shot
List (`:294`), Captions (custom-drawn copy of the same shape, `:479-491`, not through
`Head` because it needs an extra "Untimed draft" stamp `Head` has no slot for),
Translations (`:729`), Pronunciation (`:813`), Shorts (`:933`) — prints all four every
time it opens, whether or not the writer has seen it before.

**The context line is not even consistent across the studio's own pages** — four
different phrasings for the same job:

| View | Context line | file:line |
| --- | --- | --- |
| Deliverables (`Head`), ScreenNotesView, Captions | `For {doc.title \|\| 'Untitled'}` | `DeliverablesView.tsx:154`, `ScreenNotesView.tsx:121`, `DeliverablesView.tsx:486` |
| Brief | `For the whole job — {projectTitle}` | `BriefView.tsx:63` |
| Packaging | `For {doc.title} · published to {profile.label}` | `PackagingView.tsx:194` |
| Hand off | *(no "For" prefix at all — just the project title)* | `PublishView.tsx:420` |

Hand off's own header is the odd one out and, on this pass's evidence, the closest of
the four to what the trade actually does: it names the thing once, with no generated
sentence wrapped around it. That it diverges from the other three inside the SAME
codebase, unremarked, is itself evidence of accretion rather than one deliberate rule.

**Which blurbs are pure explanation (ADR 0034 says these belong in Help) versus a value
qualifier (ADR 0034 says these stay):**

Checked every `blurb` in `packages/packs/src/deliverableSpecs.ts:236-286`, the set that
reaches `Head`/the overview list:

- **Overview** ("What the edit needs, derived from the script you already wrote. Each one
  below is words, data or a spec — the studio never makes the picture itself.",
  `deliverableSpecs.ts` overview text mirrored at `DeliverablesView.tsx:200`) — pure
  explanation of the whole feature. No value in view for it to qualify. → Help, by ADR
  0034's own rule 2.
- **Shot list** (`deliverableSpecs.ts:240-241`) — two sentences. The first is a short
  definition (borderline). The second — "Mark a passage in the script to add a row — as
  many or as few as the piece needs" — is instruction that **duplicates** a SEPARATE
  paragraph already printed lower on the same page: `ShotList`'s own `dl-note` at
  `DeliverablesView.tsx:301-304` ("Select the words in the script a shot goes over, then
  add it… Mark as many passages as the piece needs, or none."). Two sentences, same
  page, saying the same thing in different words — a concrete instance of the
  "redundant" complaint, not a hypothetical one.
- **On-screen text**, **Quote cards**, **Translations**, **Shorts export**, **Editor
  handoff** (`deliverableSpecs.ts:245-284`) — each is a plain definition/explanation of
  what the page is, none qualifies a displayed value. → Help.
- **Captions** (`deliverableSpecs.ts:257-259`) — explanation, and it **also duplicates** a
  second paragraph on the same page: `norms.untimedNote` (`dl-warn`, `DeliverablesView.tsx:497`)
  already states "there are no timecodes… because timecodes would have to come from the
  recorded audio" — almost exactly what the blurb's "Real WebVTT or SRT needs the
  recorded audio" already said one paragraph above it.
- **Pronunciation** (`deliverableSpecs.ts:270`) — the shortest of the set, a one-line
  definition; still a general description rather than a qualifier of any value on the
  page, so by ADR 0034's own three-way test it is explanation, not a kept qualifier — but
  it is the entry closest to the "kept, short" end of the spectrum, worth deciding
  rather than defaulting.
- **ShortFrame's own `blurb`** — the TYPE is declared at `deliverableSpecs.ts:199-207`
  ("One plain sentence: what this frame shows, and which of its parts are real"), and
  the one concrete VALUE is at `:344-349` ("A drawing of one short, at the shape it is
  watched in… Nothing here becomes a file.") — is a genuine value-qualifier IN CONTENT,
  the same category as ADR 0034's own cited example, "A drawing, not the real thing —
  and never a file." But `ShortFrame.tsx:47-95` **never reads `frame.blurb` at all**
  (confirmed: `grep -rn "shortFrame\." apps/studio/src packages/packs/src` finds only
  test code reading `.aspectWidth`/`.aspectHeight`, never `.blurb`). The sentence that
  DOES render, at `DeliverablesView.tsx:1018-1020` ("A drawing, not the real thing — and
  never a file."), is hand-written directly in JSX — shorter than, and drifted from, the
  unused pack field saying almost the same thing. **Dead pack data plus a hardcoded
  duplicate of its own meaning, in the one blurb on this page that actually deserved to
  stay.**

**The Brief header stacks three standing paragraphs, not one** — `BriefView.tsx:65-74`:
`profile.blurb`, then a hardcoded "Every document in this project shares it…" sentence,
then `RuntimeTargetPointer`. All three render every time, unconditionally — the same
accretion pattern Deliverables shows, in a different view, already three deep.

**ADR 0034 §5's own rule, restated exactly as recorded** (`0034-help-and-preferences.md:75-81`):
kept-always-visible is for "the short qualifier that makes a VALUE honest," named
examples "an estimate, not a YouTube number," "Untimed draft," "A drawing, not the real
thing — and never a file"; moved-to-Help is "the explanatory paragraph and its
citation," with "one quiet 'How this works' link"; empty-state is "text describing what
will appear in an empty container, rendered only while it is empty." The rule already
exists and is right, on this pass's reading — Section 1 above independently arrives at
the same three-way split from the trade's side rather than the studio's own reasoning.
What Section 1–4 add is that **the rule was applied to the loose PARAGRAPHS the
interaction pass counted, and the header BLOCK itself (title / context line / help link
/ blurb, as one fixed unit printed by `Head`) was never separately checked against it** —
every `node.blurb` reaching `Head` today is exactly the "explanatory paragraph" ADR 0034
already named as belonging to destination 2, still rendering permanently in destination
1's spot.

## Found along the way

- **VS Code's `viewsContainers` title requirement**, reused from `research-materials-and-reference-readers.md:104`
  — a category-labelled panel titling itself is standard, even mandatory in VS Code's
  extension model. Corroborates Section 1's "title mandatory, description absent"
  reading from the opposite direction.
- **Apple's HIG "leave it empty if it's redundant" rule for Notes**, reused from
  `startup-and-project-models.md:15` — already in the corpus for TITLES; this pass is
  the first to apply the same reasoning to a CONTEXT LINE rather than a title, since a
  generated "For {X}" sentence is exactly the kind of restatement Apple's own example
  argues against.
- **Google Docs and VS Code both put their real explanatory system ONE LEVEL UP from the
  panel** — a Help menu, a Command Palette entry, a Getting Started page — never
  duplicated as a paragraph inside every ordinary content panel. If the studio ever
  wants to reduce `HelpLink`'s footprint rather than keep it on every view, this is the
  precedent for doing so (a single, better Help entry point rather than nine identical
  quiet links) — noted as a possibility the evidence raises, not a recommendation.
- **Hand off's header already diverges from the studio's other three "for" phrasings**
  (`PublishView.tsx:418-421`), and on this pass's reading it is the one that most closely
  matches what real tools do — named once, no generated sentence. Worth checking whether
  that was a deliberate choice or an accident of who wrote which view first; nothing in
  ADR 0027 (which named "Hand off") or ADR 0034 (which shaped the header rule) discusses
  the header's own wording, so it reads as unintentional divergence, not a recorded
  decision.

## Honest verdict

**What a header carries in the trade, across every tool checked:** a title (required,
sometimes app-enforced as in VS Code's `viewsContainers`), the panel's own actions/
toolbar, and **at most one context device** — and where a context device exists at all,
it is **the breadcrumb** (Notion's own shape: conditional on nesting, clickable,
structural) or the ambient window/tab title (Premiere, most desktop apps) — never a
second device layered on top of the first, and never a generated sentence.

**Standing explanatory paragraphs under a title:** not found anywhere in this pass,
across six tools spanning consumer (Docs, Notion, YouTube Studio), professional writing
(Scrivener) and professional video (Premiere, Resolve) software, and confirmed absent by
name in one tool's own published UX guidance (VS Code). Where explanation exists at all,
every source routes it to a SEPARATE surface — a help page, a walkthrough, a menu, a
tooltip — reachable on demand, never printed by default. This is the single most
consistent finding of the pass, and the studio's own `Head` component's permanent
`blurb` paragraph, on this evidence, is the one piece of the header block with no
precedent anywhere checked.

**What should replace the "For {title}" line, per the convention found:** the trade's
answer is not a redesigned sentence — it is **no sentence**. The two devices that
actually carry parent/context information in the tools checked are a breadcrumb
(Notion) and the ambient window/tab/project-bar title that is already showing the
document's name elsewhere on screen (Premiere, and — inside this same codebase — Hand
off's own header, which already does exactly this and is the outlier that happens to
match the trade). Whichever the studio picks, the finding is the SAME device, not a
fifth phrasing to add to the four already in use.

**What an aligned redesign is built FROM, per this pass's own findings — not designed
here:**
1. ADR 0034 §5's three-destination rule, unchanged and already correct — apply it to
   every `node.blurb` that reaches `Head`, which Section 1 confirms is uniformly
   "explanatory paragraph," destination 2, not destination 1.
2. Whichever single context device the studio already has elsewhere on screen for "which
   document is this" (the project bar's own title, per `sub-surfaces-and-the-way-back.md`'s
   already-shipped `← {document title}` back control) or a breadcrumb, rather than a new
   generated sentence — picking between those two is a design decision this entry does
   not make.
3. The two concrete duplications this pass found and can be fixed at the root rather than
   the instance: the shot-list blurb's second sentence against `dl-note`
   (`deliverableSpecs.ts:240-241` vs `DeliverablesView.tsx:301-304`), and the captions blurb against
   `norms.untimedNote` (`deliverableSpecs.ts:258-259` vs `:384`, rendered at
   `DeliverablesView.tsx:490` and `:497`) — plus the dead `shortFrame.blurb` pack field
   against its own hardcoded, drifted duplicate (`deliverableSpecs.ts:344-349` vs
   `DeliverablesView.tsx:1018-1020`).
4. The four inconsistent "for" phrasings across Deliverables/Brief/Packaging/Hand off,
   named above with file:line, as a single thing to make consistent rather than four
   separate wording fixes.

## The full helper-text census — 2026-08-21

**The owner's directive, verbatim intent:** "locate all of the helper text on all the
pages and elements — it's not standard practice; they should all be tucked into the Help
page or window." This section is the COMPLETE inventory that request calls for, checked
against the studio's own already-written law rather than against taste: ADR 0034 §5's
three-destination rule (quoted in full above, §"ADR 0034 §5's own rule, restated
exactly") plus this entry's own header findings. It supersedes nothing above — Sections
1–4's header-block analysis stands — and extends it to every OTHER standing string in the
app, not only the four printed by `Head`.

**Method.** `grep -rn` across `apps/studio/src` for `w-note`, `w-empty`, `w-label`,
`<p className=`, `blurb`, `help`, `note:`, `title="` and `placeholder=`, plus every prose
field (`blurb`, `note`, `help`) in `packages/packs/src`; every hit read in its source file
to get the real string and the condition it renders under; cross-checked against
`apps/studio/src/pages/help/helpContent.ts`'s `buildHelpPages()` list (22 pages, ids
below) and its `HelpLink`/`helpTopic` wiring (`grep -rn "HelpLink\|helpTopic"`) to find
which views already have a Help twin. Raw counts before filtering: 114 `w-note` sites, 62
`w-empty` sites, 23 `title="` tooltips, 29 `placeholder=` attributes, 26 files touching
`blurb`.

**The classes, restated from the brief:** (a) legitimate destination-1 qualifier — stays;
(b) destination-2 explanation rendering permanently — the violation class, moves behind
Help; (c) destination-3 empty-state text, correctly only-while-empty; (d) destination-3
text wrongly shown always; (e) tooltip (`title=`) — on-demand, judged leniently; (f)
placeholder sentence — flagged, the owner has been removing these.

**Headline result, stated before the tables:** the overwhelming majority of `w-note`/
`w-empty` sites are class (a) or (c) — short, value-tied qualifiers and correctly-gated
empty states, in the exact shape ADR 0034 §5 already prescribes and N6 already mostly
built. The real violation class (b) is concentrated in a SMALL, nameable set of spots:
the Deliverables blurbs this entry's Sections 1–4 already found, the Brief header's
second stacked sentence, five explanatory ledes/notes in the Craft drawer that duplicate
the Help "craft" page's own opening line almost word for word, two field notes in the
Materials reader that duplicate the Help "research" page's facts, one standing paragraph
in the Deliverables "Editor handoff" page, and one standing paragraph in Hand off
(Publish) about file-naming that has no Help twin at all yet. Nowhere in the sweep did a
genuinely new, previously-uncounted violation class turn up — every (b) row below is the
same shape Section 1–4 already diagnosed, just at a different address.

### Library (the front door)

| file:line | string (truncated) | shows | class |
| --- | --- | --- | --- |
| `LibraryPage.tsx:247-249` | "A workspace for one job — its writing, its research, and what goes out with it." | only on first run (`isFirstRun`), one line, orienting sentence per NN/g's first-run rule (cited in the file's own comment) | (c) — correctly gated, and it is the one sentence in the whole file with a citation behind its *placement* |
| `LibraryPage.tsx:330` | `{type.blurb}` — e.g. "A video script, its packaging, and what the edit needs." (`packages/packs/src/projectTypes.ts:236`) | caption under each "New project" button, always | (a) — a one-sentence caption under a template-picker button, the exact shape Word/Notion/Canva's own template pickers use (cited in `seeded-section-templates-and-roles.md`); stays |
| `LibraryPage.tsx:356-358` | "No projects yet — make your first one above." | only when the project list is empty | (c) |
| `SearchResults.tsx:42-44` | "No matches for {query}" | only when a search returns nothing | (c) |

### Craft drawer (the pull-only instruments)

The Craft tab already has a Help twin — the "craft" page's opening line: *"None of these
runs on its own, judges your writing, or gives it a score. You ask; it answers with a
plainly labelled fact, and you decide what that is worth."* Every entry below that
restates this same idea in the view itself is duplication, not merely explanation with no
home.

| file:line | string (truncated) | shows | class |
| --- | --- | --- | --- |
| `CraftTab.tsx:132-135` | "A template is something to lay over what you have written. Pick one when you want it; nothing here changes a word of your page." | always, atop the template picker | (b) — restates the Help page's own "nothing here... changes it" promise one level down; candidate for Help, no dedicated Help sub-section exists for "Method" today |
| `CraftTab.tsx:147` | "More methods join this list as they are built." | always, under the template list | (b) — a roadmap note, not a description of anything on screen; arguably drop rather than relocate |
| `CraftTab.tsx:228-231` | "{totalWords} words measured. The ruler is a way of looking — it never moves anything." | always, under the act ruler's own output | (a)/(b) borderline — the word count is a live value, but "it never moves anything" is the same promise as the drawer-level one above, repeated a third time |
| `CraftTab.tsx:251-254` | "Fifteen beats at the places they usually fall. Tick what you have — nothing is checked for you, and nothing here says your piece is wrong." | always, atop the beat sheet | (b) — restates "nothing... judges your writing" a second time |
| `CraftTab.tsx:298-300` | "Two questions for the section you are in. Optional, and only ever your own words." | always, atop the scene card | (a) — short, close to a field-group qualifier; borderline keep |
| `CraftTab.tsx:452` | "Write one paragraph that is both." | always, under the "Two cards together" combo | (a) — an instruction tied to the two words just drawn, functions like a caption |
| `CraftTab.tsx:458-461` | "These are prompts, not judgments. Nothing here reads your writing, scores it, or changes it." | always, at the foot of the whole Ideate panel | (b) — near-verbatim restatement of the Help "craft" page's opening sentence; the single clearest duplication found in this file |
| `CraftTab.tsx:515-518` | "Nothing saved yet. Select a line you like and save it — it will come back to you while you are writing something else." | only when `savedLines.length === 0` | (c) — correctly gated, and it also states the "resurfacing" mechanism, which Help's "Saved lines" fact entry already covers in one clause — minor duplication, not a violation |
| `CraftTab.tsx:180-182`, `:330`, `:417-419` | "Nothing written yet. The ruler measures words..." / "No section selected. Click a section to fill in its card." / "Select a line in your page..., then take a lens." | each only while its own precondition holds (no words / no section / nothing selected) | (c) — all three correctly gated |

### Preferences and Help windows (exempt by design, catalogued for completeness)

ADR 0034 built these two windows precisely to BE destination 2 — so their own standing
paragraphs are not instances of the violation the owner is naming; they are the target the
violation should move to. Catalogued here only so the census is honestly complete, not
because a removal pass should touch them.

| file:line | string (truncated) | note |
| --- | --- | --- |
| `PreferencesWindow.tsx:312-317, 352-355, 376-379, 405-408, 415-420, 460-463, 466-482` | pace/editor-width/right-click/theme/shortcuts/backups explanations | (a) — these ARE the destination; each is the qualifier or fact for the control directly above it |
| `PreferencesWindow.tsx:117, 364-372, 394-401` | radio-choice `blurb`s ("Warm light, the studio's own default.", etc.) | (a) — one-sentence captions beside each radio option, the same shape as `type.blurb` above |
| `HelpWindow.tsx:126-129, 189-193` | "Nothing here matches that…" / "It makes an ordinary project you can change, break and delete…" | (c) and (a) respectively — search-empty-state and a promotional line for the tutorial project, both inside Help itself |

### Editor canvas, Inspector and the right-dock tabs

Almost everything here is class (a) or (c). `InspectorTab.tsx` alone has ~15 `w-note`/
`w-empty` sites; every one read is either a method line under a derived value (the exact
ADR 0034 example, "the method line under a derived figure") or a correctly-gated empty
state. None is a standing explanatory paragraph unconnected to a value.

| file:line | string (truncated) | class |
| --- | --- | --- |
| `InspectorTab.tsx:698-701` | "The section these belonged to is gone. Their text is kept here — select a section to put one back." | (a) — explains an orphaned-takes state, tied to real data present on screen |
| `InspectorTab.tsx:860-864, 937-940` | "This section is marked as a setup." / "Nothing marked yet. Mark a section as a setup, then mark the section that pays it off." | (a) status line / (c) empty state |
| `InspectorTab.tsx:1003, 1094` | "Enter a duration greater than zero." / "Held Beats data has integrity issues…" | (a) — form-validation and data-integrity alerts, `role="alert"` |
| `InspectorTab.tsx:1199-1210, 1370-1376` | `twoClocksMethod(...)` / `targetMethod(...)` output, and "No runtime target yet. Enter the runtime you are aiming at and this says how many words that is — a guide, never a limit." | (a) — the method line under the Two Clocks and the target readout; named directly in ADR 0034 §5 as the kind that does not move |
| `InspectorTab.tsx:468, 526, 692, 868, 1158, 1177, 1437` | "No comments in this Section." / "No source passages…" / "No section selected." (×3) / "No Held Beats in this Section." / "Select a Section to add a Held Beat." | (c) — all seven correctly gated on an empty/no-selection condition |
| `RhythmTab.tsx:74, 87` | "Write a few sentences to see the rhythm strip." / "No sentences yet." | (c) |
| `TensionStrip.tsx:52-54, 85-88` | "Write a little of the opening to compare the rest of the piece with it." / "Counted as shared wording between each part's first N words and the opening's… It measures words, not quality." | (c) empty state / (a) method line |
| `VersionComparisonLens.tsx:62, 74` | `{comparison.reason}` (why a comparison is unsafe) / "No section or text additions and deletions." | (a) / (c) |
| `VersionsTab.tsx:121-123, 216-219` | "Restore this version? Your current draft stays one Undo (⌘Z) away." / "No saved versions yet. Each time you save, a version is kept here — or lock a named draft above." | (a) confirmation qualifier / (c) |
| `SelectionCommentBar.tsx:258-260` | `{unavailableReason}` — why the bar's actions are greyed on a cross-section selection | (a) — a disabled-control reason, matches `disabled-controls.md`'s own convention |
| `TimelineLanes.tsx:123, 168, 192, 221, 291, 345-347, 371` | "Nothing written yet." / "No sections yet." / "No keywords yet." / "No promises marked yet." / "No Held Beats added yet." / "No takes yet. File a take on a section to keep a version of it." / "Nothing marked as a Short yet." | (c) — seven lanes, seven correctly-gated empty states, one voice |
| `CutsTab.tsx:99-101, 106` | "No cuts yet. Removed sections are kept here so nothing is lost." / "No cuts match your search." | (c) |
| `FindingsPanel.tsx:199, 201` | "Run the writing checks to see what to look at." / "Nothing flagged. Clean pass." | (c) |
| `ClipsTab.tsx:70-72` | "Nothing marked as a Short yet — mark a moment from the Inspector." | (c) |
| `SkimView.tsx:104` | "empty" | (c) — a one-word per-section placeholder, not a sentence |
| `CommandPalette.tsx:230` | "No matching commands" | (c) |
| `ProjectTree.tsx:400-406` | (code comment, not writer-facing) documents the tree's own `.w-empty` convention | n/a |

### Materials (the research pane and full reader)

| file:line | string (truncated) | shows | class |
| --- | --- | --- | --- |
| `MaterialReader.tsx:236-238, 995-997` | "Select the words in this source that those words rest on, then link them." | only while in link-passage mode | (a) — a transient mode instruction, not a standing explainer |
| `MaterialReader.tsx:520-524` | "A quote card can be set to show these exact words while your script paraphrases. Nothing compares the two. To link a passage to your script, select it in the source's own text above — a link points there, not here." | always, beside the Direct-quotation field | (b) — this is exactly the "Direct quotation and Rights" fact already written into the Help "research" page (`helpContent.ts:301-303`); a field-level duplicate of an existing Help twin |
| `MaterialReader.tsx:542-544` | "Recorded here and read by nothing. It does not travel with a quote." | always, beside the Rights field | (b) — same duplication; the Help "research" page's Rights fact already states the field has "zero live consumers" (per `research-materials-and-reference-readers.md`) |
| `MaterialReader.tsx:1006-1008, 1020-1022` | "No materials yet — research you add appears here to read beside the script." / "No sources are used yet." / "Every source is used." | only while the list/filter is empty | (c) |
| `MaterialReader.tsx:279-281` | placeholder "Paste the research document here — it can be as long as it needs to be." | only while `material.body` is empty (guarded explicitly — see the file's own comment on why an always-on placeholder is an accessibility bug) | (f) — a placeholder sentence, though better-behaved than most: it is the ONE placeholder in the sweep that visibly guards against showing over real content |

### Brief

Already the subject of Sections 1–4's "stacks three standing paragraphs" finding
(`BriefView.tsx:65-74`); restated here only to fold it into the complete count and add the
one row that finding did not cover.

| file:line | string (truncated) | shows | class |
| --- | --- | --- | --- |
| `BriefView.tsx:65` | `{profile.blurb}` — "The few lines this video is decided by. Every one is optional." | always | (b) — already named above |
| `BriefView.tsx:68-70` | "Every document in this project shares it — the script, and anything cut from it." | always | (b) — already named above, the second stacked sentence |
| `BriefView.tsx:74` (`RuntimeTargetPointer`) | "How long it should run is set with the script — Properties ▸ Inspector, under Document." | always | (a) — NOT a violation; this is the "pointing at a fact that lives elsewhere" pattern this corpus already confirmed as trade-correct (`pointing-at-a-fact-that-lives-elsewhere.md`), stated once with a real focus-and-reveal control, not an explanation |
| `BriefView.tsx:87-92` | `{field.help}` per field — e.g. "The call to action — what you are asking of them by the end." (`packages/packs/src/briefProfiles.ts:99`) | always, one per field, `aria-describedby` | (a) — a one-sentence field description tied to the input directly below it, the standard form-field-help shape; stays |

### Packaging

Packaging is the view N6's own record names as the worst offender pre-Help ("~18
explanatory paragraphs"). Post-N6 it reads as substantially fixed: most standing notes
now carry an explicit code comment citing ADR 0034 §5 and explaining why THIS one stays.
The header's "For {title} · published to {profile}" line is already covered in Sections
1–4 above.

| file:line | string (truncated) | class |
| --- | --- | --- |
| `PackagingView.tsx:216-219, 347-350, 422, 444-446` | field `meta` lines — "You write it. One block of plain text…", "Derived from your script: one chapter per section…", "You write them, separated by commas.", "You write it, and post it yourself after publishing. Plain text." | (a) — short, source-of-the-field qualifiers, the direct field-caption shape |
| `PackagingView.tsx:297-301` | "Each button appends text you can then edit, once. A sponsorship line in the description is not enough on its own — the US FTC requires the disclosure in the video itself." | (a) — explicitly the ADR 0004 example named in ADR 0034 §5 itself ("the FTC sentence… makes an ACTION honest"); load-bearing, must not move |
| `PackagingView.tsx:306-312` | "This script marks {N} sponsor read(s)…" / "This script marks no sponsor read. If the video is sponsored, give the section that role in the Inspector…" | (a) — a live fact about the current script, not a general explanation |
| `PackagingView.tsx:354-365` | "Counted from your words, {basis.sentence} Plus any held silence — an estimate, not a recording." | (a) — the method line under the derived chapter count, ADR 0034's own named category |
| `PackagingView.tsx:376-378` | "Your script has no sections yet, so there are no chapters to derive." | (c) |
| `PackagingView.tsx:473-475` | "A drawing, not the real thing — and never a file." | (a) — ADR 0034's own named example verbatim; load-bearing |
| `PackagingView.tsx:487` (`surface.blurb`, `packagingProfiles.ts:145-181`) | e.g. "A search result: the thumbnail beside the title, with the first line or two of the description." | (a) — the SAME genuine value-qualifier pattern this entry's Section on `deliverableSpecs.ts` already confirmed for `ShortFrame.blurb` ("one plain sentence: where this is, and which fields it actually shows" — the field's own doc comment says so); stays |
| `PackagingView.tsx:572-576` | "About N characters usually show — an estimate, not a {destination} number." / "N–M words — a convention, not a rule." | (a) — labelled estimates, ADR 0004's own shape |
| **Confirmed clean:** | `profile.tagsNote`, `paidPromotionNote`, `disclosureNote`, `pinnedCommentNote` (`packagingProfiles.ts`) render ONLY inside `packagingPage()` in `helpContent.ts` — `grep` against `PackagingView.tsx` finds none of the four names. | These four citations are already correctly destination-2-only; no duplication to fix |

### Deliverables (Overview, Shot list, On-screen text/Quote cards, Captions, Translations, Pronunciation, Shorts, Editor handoff)

The `node.blurb` violations reaching `Head` (Overview, Shot list, On-screen text, Quote
cards, Translations, Pronunciation, Shorts, plus the shot-list/captions duplications and
the dead `shortFrame.blurb`) are already fully catalogued in Sections 1–4 above — not
repeated here. This section adds what that pass did not cover: `dl-note` action
instructions, the value-qualifier figcaptions, and the one deliverable page (Editor
handoff) that pass never reached because it has no `Head` and no `HelpLink`.

| file:line | string (truncated) | shows | class |
| --- | --- | --- | --- |
| `DeliverablesView.tsx:301-304` | "Select the words in the script a shot goes over, then add it — from the selection bar, the Insert menu or right-click." | always | (a)/(b) — an always-on HOW-TO instruction rather than a value qualifier; already flagged in Sections 1–4 as duplicating the shot-list blurb's own second sentence — same finding, cited here for the tally |
| `DeliverablesView.tsx:377, 497` | loose-anchor warning / `{norms.untimedNote}` | conditional / always | (a) — an honesty label on a specific row, and the caption-norms attribution ADR 0024 requires |
| `DeliverablesView.tsx:409-412, 457-460` | "A drawing of where the words sit — not the graphic, and never a file." / "A drawing of the words on a card — not the card, and never a file." | always, as `<figcaption>` on each preview frame | (a) — the ADR 0034 named pattern, applied per-frame; load-bearing |
| `DeliverablesView.tsx:373-377, 382-385` | "Leave this blank to use the source the script already records for these words: {source}. That is what you recorded… it is not a check that anything is true." / "The script records no source for these words. Link the passage…" | conditional on the field's own state | (a) — a field-consequence qualifier, not general explanation |
| `DeliverablesView.tsx:331-353` | "Pull the source's exact words from {material}" / "{material} records no direct quotation to pull yet." / "Link these words to a source passage to pull its exact words." | conditional action prompts | (a) |
| `DeliverablesView.tsx:778-780` | "Nothing here yet. Add a language, then write the script in it, paragraph by paragraph." | only when `translations.length === 0` | (c) |
| `DeliverablesView.tsx:827` | "No terms yet. Add the names this script would be read wrong without." | only when `terms.length === 0` | (c) |
| `DeliverablesView.tsx:938-948, 951-953` | "Each duration is counted {basis.sentence}" / "Nothing marked yet. Mark a section as a Short in the manuscript and it will show here." | always (method line) / empty-gated | (a) / (c) |
| `DeliverablesView.tsx:996` (`title={entry.help}` from `SHORT_FIELDS`, `:890-907`) | "This short's own title — not the video's, and not the caption." / "How it opens — its first seconds." / "Which moment is the cover, in words…" / "The line it is posted with. Hashtags go in here…" | tooltip on each Short field's input | (e) — tooltip-only, judged leniently; but note this is a genuine Help twin: the Help "shorts" page's `facts` block (`helpContent.ts:665-671`) states these same four facts by name already — the tooltip is a second, undiscoverable copy of content Help already carries |
| `DeliverablesView.tsx:1018-1020` | "A drawing, not the real thing — and never a file." | always | (a) — load-bearing, already discussed above as the ONE case where the pack's own `blurb` for this is dead code and the hardcoded copy is what actually renders |
| **`HandoffView.tsx:98`** (`node.blurb`) | the "Editor handoff" node's blurb (`deliverableSpecs.ts`) | always, no `Head`/no `HelpLink` on this page | (b) — this page was NOT reached by Sections 1–4's `Head`-only sweep because `HandoffView` draws its own header rather than using the shared `Head` component; it is the one deliverable page with NO Help twin at all today — `buildHelpPages()` has no page for "Editor handoff" |
| `HandoffView.tsx:100-103` | "Nothing on this page can be edited. It shows the script and what has been written beside it; change any of it in its own view or in the manuscript." | always | (b) — a standing explanation of what the page IS, unconnected to any one value; same missing-Help-twin gap as the blurb above |
| `HandoffView.tsx:108, 128, 229` | "The script has no sections yet." / "Nothing written in this section yet." / "There is no prose to caption yet." | conditional | (c) |
| `HandoffView.tsx:227` (`{norms.untimedNote}`) | same string as `DeliverablesView.tsx:497` | always | (a) — a THIRD render site for this one citation across the app (the Captions view carries it twice on one page per Sections 1–4's duplication finding, and this is a second view entirely); still individually honest, but worth naming as the same fact now printed in three places |

### Hand off (`File ▸ Hand off`, `PublishView.tsx`)

Already covered for its header's "For {title}" divergence in Sections 1–4. New finding
from this pass:

| file:line | string (truncated) | shows | class |
| --- | --- | --- | --- |
| `PublishView.tsx:431-436` | "Every file inside starts with the project's name, so it still says where it came from once somebody forwards it on its own. The names are plain ASCII so every unzipping tool agrees about them; your own words — Arabic included — are in the files and in the name of the zip itself." | always | (b) — a genuine standing explanation (two sentences, no live value in it), with its own code comment explaining it used to sit beside the button and was moved here when the button was pinned to the page foot; the "handoff" Help page (`helpContent.ts:685-719`) does NOT currently state the ASCII-filename fact, so this is explanation with no Help twin yet, not a duplicate |
| `PublishView.tsx:454-456, 459-463` | "Nothing here would stop the folder being written." / "Something here would stop the folder being written." / "The folder can be written. These are worth knowing first." | always (one of the three, mutually exclusive) | (a) — a live pre-flight status line, ADR 0004's plain-sentence-not-a-score shape |
| `PublishView.tsx:484-486, 527-531, 540` | "The whole job, or one document out of it…" / "The same choice applies to every document…" / `{folder.label}` | conditional/always, short | (a) |
| `PublishView.tsx:508-514, 563-565` | per-document / per-item `note` — "{format} · about {size}" / `item.note` from `publishRecipes.ts` (e.g. "One page holding the script and everything derived from it, section by section.") | always, one per checklist row | (a) — a one-sentence description beside each checkbox, the manifest-row shape; the `publishRecipes.ts` `note` fields (11 of them, `:61-188`) are all this same short, per-item form |
| `PublishView.tsx:585-589` | "Never in the folder" list — `{entry.label} — {entry.reason}` | always | (a) — states what is deliberately excluded and why, a real fact about the current export |

### Placeholder sentences (class f) — full list

Cross-checked against every `placeholder=` in the sweep (29 total). All but one are
short field labels or one-to-three-word examples ("Search all your writing…", "Term",
"Say it like", "e.g. a report or interview", "Link or citation") — legitimate, not
instructional sentences, and not flagged. Two are genuinely sentence-shaped:

| file:line | string | note |
| --- | --- | --- |
| `MaterialReader.tsx:279-281` | "Paste the research document here — it can be as long as it needs to be." | guarded to empty-only (see Materials table above); the most defensible placeholder sentence found |
| `MaterialReader.tsx:517` | "What the source said, word for word…" | a field-purpose placeholder, always-empty by construction (it is the Direct-quotation field before anything is typed) — shorter and closer to a label than an instruction; low-priority |

### Tooltip-only sentences (class e) — full list

All 23 `title="..."` literal attributes found are single words or short phrases (Dismiss,
Preferences, Replace, Match case, Previous match, Close, Add material, Rename this
milestone, Use this take, Deliverables) — none carries a standing sentence, so class (e)
has no violation rows from literal `title=` attributes. The one dynamic exception is
`DeliverablesView.tsx:996`'s `title={entry.help}`, already listed in the Deliverables
table above, which does carry sentence-length help text and does duplicate a Help page.

## Tally

| Class | Count (rows catalogued above) | Note |
| --- | --- | --- |
| (a) legitimate qualifier — stays | ~55 | The large majority; concentrated in Inspector, Packaging, Publish, Preferences |
| (b) explanation rendering permanently — the violation | 15 | Overview/Shot-list/On-screen-text/Quote-cards/Translations/Pronunciation/Shorts blurbs (Sections 1–4) + Brief's 2 stacked sentences + 5 Craft-drawer ledes + 2 Materials field notes + Editor-handoff blurb + Editor-handoff read-only note + Hand-off's file-naming paragraph |
| (c) empty-state, correctly gated | ~45 | Every empty state checked across Timeline, Inspector, Craft, Materials, Deliverables, Cuts, Findings, Clips, Library, Search, Command palette was correctly conditional; **zero (d) rows found** — no standing-container text was caught rendering when it should not |
| (d) empty-state shown always (wrong) | 0 | None found — the studio's `.w-empty` discipline (confirmed as "used on about twenty surfaces" per `projectTreeModel.ts:49`'s own comment) held everywhere checked |
| (e) tooltip-only | 1 substantive | `DeliverablesView.tsx:996`'s `title={entry.help}`; all literal `title=` attributes are short, non-sentence tooltips |
| (f) placeholder sentence | 2 | Both in `MaterialReader.tsx`; one already self-guards to empty-only |

**Which class-(a) rows are genuinely load-bearing and must NOT be swept away**, beyond
ADR 0034 §5's own five named examples ("an estimate, not a YouTube number", "40
characters too many", "Untimed draft", "A drawing, not the real thing — and never a
file", the FTC sentence): every method line under a derived clock or count
(`twoClocksMethod`, `targetMethod`, the chapter "Counted from your words…" line, the
Shorts "Each duration is counted…" line, the Tension strip's "Counted as shared wording…"
line) — removing these would leave a bare number with no honesty label, which is exactly
what ADR 0004 forbids; every per-frame "A drawing… never a file" figcaption (four sites
now confirmed: Packaging preview, Overview shorts preview, the two ScreenNotesView
frames); the `RuntimeTargetPointer` sentence (a confirmed-good "pointing at a fact
elsewhere" device, not an explanation); and every field-level `meta`/`help` caption that
states what a field IS or where its value comes from (Packaging's field metas, Brief's
`field.help`, Publish's per-item `note`).

## Verdict, framed for a removal pass

**Moves to Help** (destination 2 — the true violation class, 15 rows):
1. The seven `node.blurb` strings already named in Sections 1–4 (Overview, Shot list,
   On-screen text, Quote cards, Translations, Pronunciation, Shorts) — Help already has a
   page for six of the seven; only the Overview blurb needs a page-level home confirmed
   (it likely belongs in the existing `deliverablesOverviewPage()`, which already exists).
2. `BriefView.tsx:68-70`'s "Every document in this project shares it" sentence — the
   Brief Help page already exists; this is one sentence to relocate.
3. The five Craft-drawer ledes/notes (`CraftTab.tsx:132-135, 147, 251-254, 458-461`, and
   the borderline `:228-231`) — the Help "craft" page already states the umbrella
   promise; these are redundant restatements of it at the instrument level and are the
   single most duplicative finding in this pass.
4. `MaterialReader.tsx:520-524` and `:542-544` — both already have an almost-exact twin
   in the Help "research" page's "Direct quotation and Rights" fact; this is pure
   duplication, the strongest removal case in the whole census per the brief's own
   instruction to prioritize exactly this shape.
5. `HandoffView.tsx:98` (the Editor-handoff `node.blurb`) and `:100-103` (the read-only
   note) — this page has NO Help twin today; a removal pass here means writing a new
   Help page/section for "Editor handoff" first (Help ships before removal, per
   `helpContent.ts`'s own stated order), then moving both sentences into it.
6. `PublishView.tsx:431-436` (the file-naming paragraph) — also has no Help twin yet;
   the "handoff" Help page exists and would gain one more fact block.

**Collapses to empty-state-only** (destination 3): no rows found needing this move — the
census's (d) count is zero. The studio's empty-state discipline is already sound
end-to-end; this is a genuine clean result, not an oversight in the sweep (every `w-empty`
site was individually opened and its render condition checked, not inferred from the
class name).

**Stays, with its reason** (destination 1 — everything tallied in the "load-bearing"
paragraph above, plus the ~55 (a) rows in the tables): method lines under derived values,
per-frame drawing disclaimers, field-level captions/help text, live status/pre-flight
lines, the `RuntimeTargetPointer` device, and the FTC sponsorship sentence. None of these
should move — moving them would either strip an honesty label ADR 0004 requires or break
a field's own description away from its input.

**Judged leniently, not acted on**: the one tooltip (`DeliverablesView.tsx:996`) and the
two placeholder sentences (`MaterialReader.tsx:279-281, 517`) — on-demand text, lower
priority than the 15 permanently-rendering violations above, worth a mention in the same
pass but not the headline of it.

**What this section deliberately does not do**: redesign anything, decide exact new
Help-page wording, or touch the header-block question Sections 1–4 already answered
(the "For {title}" line, the four inconsistent phrasings). It is the classified
inventory the brief asked for — the data a build brief for a removal pass would start
from.

## Extended 2026-08-27 (G12b, build-wave grounding): the state-echo label census

**A second, distinct violation class from the ones above** — this file's own Sections
1-4 census a STANDING EXPLANATION printed under a title; this section is the different
pattern the register named (row 39): a plain-text state word sitting BESIDE a toggle/
control whose own label or `aria-pressed` state already makes the current state legible.
The same "no over-explaining" principle, a different surface shape, so it is recorded
here rather than folded into the earlier table's own categories.

**Method**: a grep-level sweep of `apps/studio/src` for (a) every ternary of the shape
`condition ? 'StateWord' : 'OtherStateWord'` rendered as visible text (`'Marked'`/`'Not
marked'`, `'On'`/`'Off'`, `'Enabled'`/`'Disabled'`, `'Open'`/`'Resolved'`, and a dozen
neighbouring pairs), and (b) every `aria-pressed`-bearing control across
`apps/studio/src/pages/editor` and `apps/studio/src/app`, with its surrounding markup
read for an adjacent state-word `<span>`.

**Result: the pattern is NOT widespread** — most of the studio's toggle controls already
avoid it. Every `aria-pressed` site checked (`EditorPage.tsx`'s status-bar cluster,
`PreviewLens.tsx`, `TeleprompterLens.tsx`, `FindReplaceBar.tsx`, `ManuscriptMasthead.tsx`,
`MobileMenu.tsx`, `FindingsPanel.tsx`, `PackagingView.tsx`,
`canvas/FormatMarkControls.tsx`) is either an ICON-ONLY button (state carried by
`aria-pressed` plus a tooltip, no visible text echo at all) or a menu row whose own
checked/label state is the only representation — the correct pattern, confirmed as
already the norm rather than the exception.

**Two candidates found, one clean, one mixed:**

1. **Clean case — `InspectorTab.tsx:883`, `ReelRow`.** `<span className="w-value
   ed-reel-state">{marked ? 'Marked' : 'Not marked'}</span>` sits directly beside a
   button whose own label already states the opposite of the current state ("Mark as a
   Short" when NOT marked, "Remove mark" when marked) and whose `aria-pressed` already
   carries the state for assistive tech. The plain-text span adds nothing a sighted
   reader cannot already infer from the button's own words — a clean removal candidate.
2. **Mixed case — `InspectorTab.tsx:397`, `CommentsGroup`'s per-comment status line.**
   `{comment.state === 'open' ? 'Open' : 'Resolved'} · {comment.anchor.state ===
   'attached' ? 'Attached' : 'Detached — ...'}` sits above a Resolve/Reopen button pair.
   The FIRST half (Open/Resolved) is arguably redundant with the button's own verb
   (Resolve implies currently-open, Reopen implies currently-resolved) — a candidate.
   The SECOND half (Attached/Detached) is NOT redundant — it states a fact with no other
   on-screen representation at all (no button, no icon, nowhere else this state is
   legible). **A removal pass must not delete the whole line** — only the Open/Resolved
   half is a genuine candidate, and only after confirming the Resolve/Reopen button pair
   is itself unambiguous enough to carry that meaning alone.

**For a removal pass**: fix #1 outright (drop the `ed-reel-state` span, keep the button
and its `aria-pressed`/label exactly as shipped). Treat #2 as a judgment call, not a
mechanical removal — split the compound status line so the Attached/Detached half
survives regardless of what happens to the Open/Resolved half.

Checked 2026-08-27.

## Extended 2026-08-27 (second live-review batch, register row 45, direction 16) — the CUT/MOVE/KEEP re-judgment, and two real blind spots in the guard's own reach

**The ruling.** Direction 16: "don't write to me any of this disclaimer or explanatory
shit anywhere on the studio." This is BLUNTER than ADR 0034 §5's own class-(a) carve-out
(a short value qualifier stays) — the owner's own quoted examples ("A drawing, not the
real thing — and never a file," "Premiere time: not set · set on the Packaging page")
are both things ADR 0034 §5 and the first standing-prose pass judged as legitimate,
load-bearing qualifiers, and the owner is overruling that judgment directly on the
record, not merely weighing it (CLAUDE.md's "owner decisions outrank records" rule
applies verbatim here — the record moves, not the app back). So this sweep re-judges
`standingProse.test.ts`'s own TABLE plus the register's five named instances plus two
more this pass found by reading past the guard's own stated blind spots.

**Verdict key.** CUT = delete the sentence outright. MOVE = the FACT is real and
load-bearing but the sentence is not — name its quieter home (Help topic, a `Tooltip`).
KEEP = an honest VALUE or a short qualifier ADR 0004 protects, distinguishable from a
disclaimer because its CONTENT is data (varies per item/state), not a fixed boilerplate
sentence explaining the surface itself.

### The five register-named instances

| Site | Text | Verdict |
|---|---|---|
| `DeliverablesView.tsx:1470-1472` (`dl-preview__note`, Shorts frame) | "A drawing, not the real thing — and never a file." | **CUT.** The owner's own quoted example. The underlying DATA guarantee (nothing becomes a file) is a code property, not this sentence, and is untouched. |
| `DeliverablesView.tsx:1560-1564` (`dl-teaser__premiere`) | "{label}: {value or 'not set'} · set on the Packaging page" | **SPLIT.** The VALUE half ("{label}: {value}", or the honest word "not set" when unset) is a real fact worth keeping in some plain form — KEEP that part. The "· set on the Packaging page" clause is the disclaimer/pointer half direction 16 targets — **CUT** it outright (the writer already has Navigator to reach Packaging; naming the destination in a trailing sentence is exactly the over-explaining row 39 already named as a global rule). If a real jump-to-Packaging affordance is wanted later, the corpus's own `pointing-at-a-fact-that-lives-elsewhere.md` rule is to make the DESTINATION'S NAME itself the link, never a trailing "set on the X page" sentence. |
| `PackagingView.tsx:641-643` (`pk-preview__disclaimer`) | "A drawing, not the real thing — and never a file." | **CUT — a reversal.** `standingProse.test.ts`'s own TABLE (this file's earlier pass) named this row "ADR 0034 §5's own named example, load-bearing" — that verdict is now directly overruled by the owner's live ruling, per CLAUDE.md's owner-outranks-records rule. The ADR 0034/0024/0025 addendum this phase writes must say so by date, not just delete the row silently. |
| `PreviewLens.tsx:434` (`pv-camera__note`) | "A labelled frame — not footage, and never a file." | **CUT.** |
| `PreviewLens.tsx:441` and `:449` (`pv-overlay__note`, lower-third and quote-card) | "A drawing — never a file." (×2) | **CUT**, both. |

### Found along the way: two more instances the register did not name, and why the guard could not see either

- **`ScreenNotesView.tsx:457-459` and `:524-526`** (`LowerThirdFrame`/`QuoteCardFrame`,
  each a `<figcaption className="w-note dl-frame__caption">`): "A drawing of where the
  words sit — not the graphic, and never a file." / "A drawing of the words on a card —
  not the card, and never a file." Same family, same verdict — **CUT**, both. **Why the
  guard missed them:** `standingProse.test.ts`'s own scanner only walks `<p>` and
  `<span>` tags (`scan()`, `if (tag === 'p' || tag === 'span')`) — a `<figcaption>` is
  invisible to it by construction. A real, second, independent blind spot from the one
  below.
- **`PreviewLens.tsx:434/441/449` are also a distinct blind-spot CLASS**, worth stating
  even though the register already named the exact lines: the scanner keys on the
  literal token `w-note` (`hasWNote`), and these three use `pv-camera__note`/
  `pv-overlay__note` — a real class, styled the same way, but not the token the guard
  greps for. Two different reasons, one shape of gap: **the guard's own tag list and its
  own class-token match are both narrower than the real surface.** Since every instance
  found this pass is being CUT rather than kept, the guard does not strictly need
  widening to close this specific gap (a deleted paragraph produces no hit either way) —
  but the gap itself is real and worth naming so the next new disclaimer written in a
  `<figcaption>` or a differently-named note class does not slip through silently the
  same way.

### The re-judgment of `standingProse.test.ts`'s own 30-row TABLE (as of this pass)

Read every row's actual line in context (not just its recorded `reason`) before
re-judging. The great majority are genuine ADR 0004 value qualifiers or per-item content
data, not disclaimers, and stay:

| File:line | What it is | Verdict |
|---|---|---|
| `BriefView.tsx:85` | `{field.help}` — a per-field help caption, one sentence, tied to the ONE input beside it | **KEEP** — a field's own named help text (the standard form-hint convention), not a page-level disclaimer; content is per-field data. |
| `CraftTab.tsx:149` | `{t.summary}` — a template's own one-line description in a picker list | **KEEP** — content data, the template-picker-caption convention (Word/Notion/Canva). |
| `CraftTab.tsx:282` | `{beat.note}` — a checklist beat's own description | **KEEP** — content data. |
| `CraftTab.tsx:305` | "Two questions for the section you are in. Optional, and only ever your own words." — a FIXED sentence above two fields | **CUT.** This is the "for {X}"/generic-preamble shape the FIRST standing-prose pass already found problematic elsewhere; the two fields below are self-explanatory, and "optional" belongs on the fields themselves if it needs to be said at all (a lighter marker, not a sentence). |
| `CraftTab.tsx:459` | "Write one paragraph that is both." — a fixed instruction beneath a live two-word writing prompt | **KEEP** — a functional task instruction for an interactive exercise (without it a writer would not know what "both" refers to), not an explainer about the tool; distinct in kind from a disclaimer. |
| `DeliverablesView.tsx:308` | `{node.blurb}` — an overview list row's own summary | **KEEP** — content data. |
| `DeliverablesView.tsx:617` | `{node.blurb}` — Captions' own summary, incl. a "pick a language" instruction | **KEEP** — already vetted once (first pass) as a unique functional instruction, not decoration; direction 16 does not newly implicate it. |
| `DeliverablesView.tsx:683` | "Counted from your words, not from audio, {basis.sentence}" | **KEEP** — ADR 0004's own named method-line shape, explains a derived NUMBER, exactly what direction 16 explicitly preserves ("Honest VALUES stay values"). |
| `DeliverablesView.tsx:1383` | "Each duration is counted {basis.sentence}" | **KEEP** — same method-line shape. |
| `ScreenNotesView.tsx:408` | Source-origin "linked" branch — a field-consequence fact (what leaving the field blank does) | **KEEP** — a live behavioural fact, not decoration. |
| `ScreenNotesView.tsx:417` | Source-origin "none" branch — a live fact about the current document plus an instruction | **KEEP.** |
| `InspectorTab.tsx:1509` | Two Clocks method line | **KEEP** — ADR 0034 §5's own named example. |
| `PackagingView.tsx:382` | The FTC-disclosure sentence | **KEEP** — a legal-consequence fact that makes an action honest, ADR 0034 §5's own named example; direction 16 does not target this shape. |
| `PackagingView.tsx:391` | Live fact: which sections this script marks as sponsor reads | **KEEP** — a value, data-driven per document. |
| `PackagingView.tsx:439` | "Counted from your words… an estimate, not a recording." | **KEEP** — method line. |
| `PackagingView.tsx:641` | "A drawing, not the real thing — and never a file." | **CUT — see above; a reversal of this file's own prior verdict.** |
| `PackagingView.tsx:740` | "About N characters usually show — an estimate…" / "N–M words — a convention, not a rule." | **KEEP** — value qualifier under a specific number. |
| `ProjectNodeView.tsx:91-92` | `{content.blurb}`/`{content.note}` — a component-level EMPTY state | **KEEP** — an empty state (ADR 0034 destination-3), not a disclaimer on a working surface. |
| `PublishView.tsx:563` | "Makes one .zip folder… Nothing is uploaded anywhere." + an adjacent `HelpLink` | **MOVE.** A standing explainer of what the page's action does, sitting permanently under the header — exactly direction 16's target shape. A `HelpLink` already sits beside it: fold the explanation fully into that existing Help topic (`handoff`) and drop the inline paragraph. |
| `PublishView.tsx:650` | "One row for each thing the folder can hold, and whether {doc} has it yet." — a fixed legend above a self-describing checklist | **CUT** (or MOVE to Help if genuinely needed for a first-time user) — the checklist rows below already carry a label and a live status note each (`:790`), making this preamble redundant restating of what is already visible. |
| `PublishView.tsx:708` | `{format label} · about {size}` / "Still reading this one." | **KEEP** — a live per-document fact, the manifest-row shape. |
| `PublishView.tsx:727` | "The same choice applies to every document…" / "From the document {title}." | **KEEP** — a real scope fact directly relevant to the checkboxes beneath it (tells the writer whether their choice is global or single-document). |
| `PublishView.tsx:767` | `{folder.label}` | **KEEP** — content data. |
| `PublishView.tsx:790` | `{item.note}` / "Nothing in this yet." | **KEEP** — per-item content data, or an honest empty value. |
| `TensionStrip.tsx:51`/`:61` | `{caption}` — the strip's own computed proxy caption | **KEEP** — a data-driven value, not fixed boilerplate. |
| `TensionStrip.tsx:85` | "Counted as shared wording… It measures words, not quality." | **KEEP** — ADR 0034 §5's own named method-line example. |
| `HelpWindow.tsx:83` | Help rendering a page's own source block | **KEEP** — this literally IS Help (destination 2), not an instance of the pattern at all. |
| `PreferencesWindow.tsx:141`/`:208`/`:209` | Option blurbs, a pace hint and its citation | **KEEP** — Preferences is destination 2 by design, per this file's own first pass. |
| `PreviewLens.tsx:617` | "Every time here is an estimate (~)… not a measured runtime." | **KEEP** — method line, ADR 0004. |

**Net effect:** of the 30 existing rows, **4 move to CUT or MOVE** (`CraftTab.tsx:305`,
`PackagingView.tsx:641`, `PublishView.tsx:563`, `PublishView.tsx:650`); the remaining 26
are genuine class-(a) qualifiers or content data and stay exactly as this file's own
first pass already found. Combined with the five register-named instances and the two
found-along-the-way `ScreenNotesView.tsx` figcaptions, **the definitive cut list for this
phase is nine sites CUT outright, one SPLIT (keep the value, cut the pointer clause),
and two MOVED to an existing Help topic** — a small, nameable set, the same shape the
first pass's own census found ("the violation class is small and nameable").

### Quick-confirm: how real products render a derived fact that is not set yet

Checked for the Premiere-time case specifically (`DeliverablesView.tsx:1562`'s "not
set"). Two real, dated, named sources, in tension with each other, both worth stating
honestly rather than picking the more convenient one:

- **The Morningstar Design System** (`designsystem.morningstar.com`, its own published
  editorial/punctuation guidance, fetched 2026-08-27) documents an em dash as its
  convention for missing data in a table cell — a real, named, first-party design-system
  rule, not a general web opinion.
- **Accessibility guidance** (general web accessibility writing on dash usage, fetched
  the same pass) recommends a plain word or short phrase ("No data," "Not applicable,"
  "None") over a bare dash specifically because a dash can be misread or skipped by a
  screen reader, and because a dash alone does not say WHY a value is missing.

**Verdict for this studio:** the current word, "not set," already lands on the
accessibility-preferred side (a plain, honest, unambiguous word, exactly ADR 0004's own
value-labelling convention) — no change needed to that half. The Morningstar em-dash
convention is real but is a DIFFERENT context (a dense data table with many empty
cells, where a dash's compactness matters); it is not evidence to prefer a dash over the
plain word here, in a single labelled line of prose. Keep the plain word; the fix this
phase needs is only the pointer clause after it (see the SPLIT verdict above).

Checked 2026-08-27.
