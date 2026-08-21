# View headers and standing explainers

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
