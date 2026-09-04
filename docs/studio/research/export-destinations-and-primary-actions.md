# Export destinations and the one primary action

**Provenance:** the model that wrote this entry was not recorded — it predates the provenance rule (ADR 0159, 2026-09-03).

**Index summary (moved from INDEX.md on 2026-09-03):** F6's two stated conventions, checked and both held: the export step gets a **permanently visible named destination** (Resolve's Deliver page on a bottom rail; Premiere's Import·Edit·Export header tabs, where Export is a full-screen mode, not a dialog; YouTube Studio's left sections) — with Final Cut as the real counter-family (a Share *button*, destinations configured in Settings); and **one primary action, top-right, opening a panel in place and never navigating away** (Descript Export, Docs/Figma/Canva Share, Premiere's Quick Export). The two are not rivals — Premiere ships both. Premiere's header (tabs left · project name and save status centre · action right) is the closest published match to this studio's project bar. Also: "destination" is Apple's shipped word for a saved export *configuration*, flagged for the reserved-word table before anyone adopts it as a writer-facing noun. Checked 2026-08-20. **Second pass, 2026-08-28** (register row 64): grounds the owner's "Export ▸ document ▸ file type" three-level submenu sketch against real apps. Apple's HIG, quoted directly: "restrict [submenus] to a single level." Google Docs, Word, Illustrator and Scrivener's Compile all checked — none chains a third menu level for a two-axis (which document × which format) export; each stays one flat level or moves both axes into one dialog. No real precedent found for a three-level Export chain.

_Checked 2026-08-20 (F6). Reuse this before searching the web; add to it — with a new date — when something here is re-verified or extended._

_Context: F6's stated research base (in [`../reference/production-run-2026-08-18-review/FIX-PHASES.md`](../reference/production-run-2026-08-18-review/FIX-PHASES.md)) asserted two conventions without citations — that the export step is "a named destination in a persistent rail" and that the final send is "a single fixed primary action, top-right". This entry checks both, and they hold. It also finds that they are **two different conventions serving two different jobs**, not one convention stated two ways — which matters, because F6 plans to build both._

## Does "the export step" get a persistent, named home INSIDE the workspace?

**Verdict: CONFIRMED for workflow-shaped tools — the export step is a first-class, permanently visible destination alongside "edit", not a dialog you summon.**

- **DaVinci Resolve** puts seven pages on a navigation bar along the **bottom** of the window — Media · Cut · Edit · Fusion · Color · Fairlight · **Deliver** — one per stage of the job, always visible, switched by clicking its tab. Deliver is the last of the seven and is where the project is exported ([2 Pop / CalArts — DaVinci Resolve Interface and Pages](https://2pop.calarts.edu/technicalsupport/davinci-resolve-interface/); [MotionVFX — The Constant Elements of DaVinci Resolve Interface](https://www.motionvfx.com/know-how/davinci-resolve-interface/)). The point to take is structural: export is a **peer of editing**, given the same kind of home and the same weight, not a sub-action of it.
- **Premiere Pro** reached the same shape in April 2022 by redesigning its header. A new header bar carries three tabs — **Import · Edit · Export** — described by Adobe as "a logical, left-to-right flow" through "the main stages of the process"; editing workspaces (Color, Graphics, Audio) moved into a dropdown on the right ([Adobe blog — New in Premiere Pro: redesigned import and export](https://blog.adobe.com/en/publish/2022/04/12/new-in-premiere-pro-redesigned-import-and-export-integrated-reviews-and-auto-color)). Export is a **full-screen mode**, not a dialog — one reviewer describes it as a "destination-centric full-screen mode that is focused on where your video is going" ([ProVideo Coalition — A new Adobe Premiere Pro experience begins with new Import and Export workflows](https://www.provideocoalition.com/a-new-adobe-premiere-pro-experience-begins-with-new-import-and-export-workflows/)). Same review records that the header bar appears **not to be hideable**, unlike the workspace header it replaced — i.e. Adobe made this rail deliberately permanent.
- **YouTube Studio** keeps a persistent left rail of named sections — Dashboard · Content · Analytics · Community · Subtitles · Copyright · Earn · Customization · Audio Library — each a destination you navigate to, always visible ([Google — Navigate YouTube Studio](https://support.google.com/youtube/answer/7548152?hl=en)). It has no single section called "export"; the publishing work is split into several named destinations (Subtitles, Customization, Content). Worth noting precisely because F6's premise was "writers look for deliverables as a named destination" — YouTube Studio supports the *named destination* half, not an *export* destination specifically.

**Counter-family, and it is a real one:** **Final Cut Pro** does **not** give export a page or a rail. Sharing is a **toolbar button** (plus File ▸ Share), and the export configurations — "destinations" — are managed in a Destinations pane inside the app's Settings window, where you can add, delete, and bundle them ([Apple — Create share destinations in Final Cut Pro](https://support.apple.com/guide/final-cut-pro/create-share-destinations-ver9fd008a21/mac); [Apple — Intro to sharing projects](https://support.apple.com/guide/final-cut-pro/intro-to-sharing-projects-ver9d10063a/mac)). So among the three big NLEs, two put export on a rail and one puts it on a button. The word **"destination"** is Apple's own term for a saved export configuration, which is useful vocabulary but means something narrower than "a place in the app you navigate to".

**For this studio:** the rail convention is real and well supported, and the tree stays the home (ADR 0023) — the fix is to make its rows real destinations that actually open their surface, which is exactly the Resolve/Premiere shape applied to a tree instead of a tab strip. But note what the evidence does **not** say: no source found says a rail must *replace* a primary action. Premiere ships both at once (see below), which is the direct precedent for F6 building both a destination row and a Hand off button.

## Is there ONE persistent primary action in an editor's chrome, and where does it go?

**Verdict: CONFIRMED, and unusually consistent — top-right, one word, opens a panel in place rather than navigating away.**

| Tool | Label | Placement | What pressing it does |
| --- | --- | --- | --- |
| **Descript** | **Export** | "the top-right corner of the editor" | Opens an **Export window** offering destinations (Descript web link, Headliner, Transistor, local file) ([Descript — Publish or export your content](https://help.descript.com/hc/en-us/articles/10119646702093-Publish-or-export-your-content)) |
| **Google Docs** | **Share** | Top right of the window, as a filled blue button | Opens a sharing dialog ([Google Workspace Learning Center — Document sharing basics](https://support.google.com/a/users/answer/9305685?hl=en)) |
| **Figma** | **Share** | "Open the file and click **Share** in the top-right corner" | Opens a **share modal** ([Figma — Share files and prototypes](https://help.figma.com/hc/en-us/articles/360040531773-Share-files-and-prototypes)) |
| **Canva** | **Share** | Top right-hand corner of the editor | Opens a share panel with link/email/download options ([Canva — Sharing designs via link or email](https://www.canva.com/help/share-via-link-or-email/)) |
| **Premiere Pro** | **Quick Export** | Header bar, right side, next to the Export tab | Exports with a saved preset **without leaving the editing workspace** ([Adobe blog, above](https://blog.adobe.com/en/publish/2022/04/12/new-in-premiere-pro-redesigned-import-and-export-integrated-reviews-and-auto-color)) |

Three findings sit inside that table and are easy to miss:

1. **The press opens something in place — it does not navigate.** Every one of the five opens a panel, modal, or window over the current view. Not one of them takes the writer away from the document. This is the sharpest single result of the pass, and it directly constrains F6: a **Hand off** button in the project bar should raise a panel, not swap the main surface.
2. **The label is one word, and it names the outcome, not the mechanism.** Export / Share / Export / Share / Quick Export. Nothing is called "Publish workflow" or "Output options". (This studio's own word, **Hand off**, was already argued out against Publish/Package/Compile in ADR 0027 — that decision needs no reopening, and this evidence supports its shape: short, outcome-named.)
3. **The label may change to state what will happen next.** Descript's button reads **Export** the first time and **Update** afterwards, once a web link exists and the content has changed since ([Descript, above](https://help.descript.com/hc/en-us/articles/10119646702093-Publish-or-export-your-content)). That is a shipped precedent for a primary action whose wording tracks state — useful for this studio, which already cares a great deal about a control saying what it will actually do (ADR 0047).

**A primary action and a destination are not rivals.** Premiere ships **both** simultaneously and for different jobs: the **Export tab** is the full destination-centric mode for setting a job up properly, while **Quick Export** is the one-press accelerator that never leaves the editor. Final Cut similarly pairs its Share button with a Destinations settings pane. So "rail vs. button" is a false choice — the pattern is *button for the routine send, destination for the full setup*.

## Does any comparable tool put that action in a project/title bar shaped like Katib's (back-link · name · status)?

**Verdict: CONFIRMED — Premiere's 2022 header bar is very nearly that exact layout, and Google Docs is a second, weaker match.**

Premiere's header bar reads, left to right: the **Import · Edit · Export** tabs (navigation), the **project name with its save status** in the centre — one reviewer's whole complaint about the redesign was noticing "that little asterisk that lives next to the current project name to let you know it is unsaved seems to be gone" ([ProVideo Coalition, above](https://www.provideocoalition.com/a-new-adobe-premiere-pro-experience-begins-with-new-import-and-export-workflows/)) — and then workspaces plus **Quick Export** on the right. That is: navigation left, identity-and-status centre, primary action right, in one always-visible bar. Katib's project bar (back-link · name · status strip) is the same instrument with the same three jobs.

Google Docs is the same idea in a web app: the document title sits top-left under the app logo (which doubles as the way back to the Docs home), and the blue **Share** button sits top-right ([Docswrite — Google Docs Toolbar guide](https://blog.docswrite.com/google-docs-toolbar-a-step-by-step-guide); [Google, above](https://support.google.com/a/users/answer/9305685?hl=en)). **Honest limit:** no first-party Google page found in this pass states the position of the save-status indicator ("Saved to Drive") relative to the title, so treat the *status* half of the Docs match as observed-in-product rather than cited. The Premiere citation carries that half on its own.

**For this studio:** putting **Hand off** at the right end of the project bar, opposite the back-link, with the name and status between them, is the convention rather than a departure from it — and it is the layout of the closest professional analogue (Premiere) rather than a web-app-only habit. Recorded so the placement does not get re-argued from taste.

_As shipped (2026-08-20, ADR 0050 §4): exactly that — one `.ed-handoff` button at the trailing end of the project bar, `Hand off`, one word, opposite the leading back control. **Two departures from the evidence above, both deliberate and both named here so nobody re-derives them from taste.**_

_**(1) It is a ROUTE, not a panel button.** The sharpest single finding of this pass — every surveyed primary action opens a panel IN PLACE and not one of them navigates away — is not followed, because Katib's Hand off is a full swapped surface (ADR 0027) and rebuilding it as a popover is a phase of its own, not a step inside one. So the control takes the **YouTube Studio** half of the evidence (a named destination you go to) rather than the **Final Cut** half (a panel the button raises). That is the half that fits a surface-swap studio, and the control says so rather than pretending: it carries `aria-current="page"` while the surface is up — the project tree's own currency — instead of the `aria-pressed` of a switch or the accent of a commit. The commit ("Make the folder") stays on the surface. **What this leaves open:** if the Hand off surface ever becomes a panel, this control changes meaning, not just placement._

_**(2) The bar now carries five things, against Apple's cap of three** ([`sub-surfaces-and-the-way-back.md`](sub-surfaces-and-the-way-back.md)'s own "Found along the way" flagged it at four and said to resist a fifth). The honest reconciliation, and it is a reading rather than an exemption: Apple's cap is **title + back + one control that manages the view's contents**, and it counts CONTROLS. On this bar, back and Hand off are the only two controls; the project name is the title, the type label is a qualifier ON that title, and the promise strip is a read-only status readout. That reads as `back · [title · type · status] · one control` — three slots, which is also exactly how Premiere's own header reads (navigation · identity-and-status · action) in a desktop app rather than on a phone. The cap is not violated so much as it was being counted wrong. **The resistance still stands for a SIXTH thing, and now has a sharper test: the next thing added to this bar must be a control that manages the view's contents, or it does not go here at all.**_

## Found along the way

- **"Destination" is Apple's shipped term for a saved export configuration** (a preset plus a target), not for a place in the UI ([Apple, above](https://support.apple.com/guide/final-cut-pro/create-share-destinations-ver9fd008a21/mac)). Final Cut also has **destination bundles**, which export several outputs at once from one action. If this studio ever wants a word for "one press, several deliverables", that concept already has a name in the tool this product borrows most of its metaphors from. Flagged for the reserved-word table (ADR 0039) *before* anyone adopts "destination" as a writer-facing noun — F6's own prose already uses it loosely for tree rows, which is a different meaning.
- **Premiere's header bar appears not to be hideable** ([ProVideo Coalition, above](https://www.provideocoalition.com/a-new-adobe-premiere-pro-experience-begins-with-new-import-and-export-workflows/)) — notable in an application otherwise famous for letting every panel move. A vendor that customisable choosing to make one bar permanent is evidence that a project bar is the right thing to keep always-visible, and relevant to the dock-clearing mode question in [`focus-and-distraction-free-modes.md`](focus-and-distraction-free-modes.md): decide explicitly whether the project bar survives that mode.
- **Resolve's rail is at the BOTTOM of the window**, not the top ([2 Pop, above](https://2pop.calarts.edu/technicalsupport/davinci-resolve-interface/)). The two tools that ship a workflow rail disagree about which edge it lives on, so "workflow rails go at the top" is not a convention — only "a workflow rail is permanently visible" is.
- **YouTube Studio has no single "export" section.** The publishing job is spread over Content, Subtitles and Customization ([Google, above](https://support.google.com/youtube/answer/7548152?hl=en)). Anyone citing YouTube Studio as precedent for a single deliverables destination is over-reading it; it is precedent for *named destinations in a persistent rail*, which is the half F6 actually needs.
- **A bottom-pinned action bar must be a DIRECT child of the scrolling element** (platform fact, 2026-08-20). CSS sticky positioning offsets an element within **its own parent's box**, clamped to the scrollport — so a `position: sticky; inset-block-end: 0` bar nested one section deeper than the scroll container is pinned only while *that section* is on screen, which for an action bar at the foot of a long page means it appears exactly when the writer has already scrolled to where it was anyway. The fix is structural, not stylistic, and it is invisible in the stylesheet: `.pb-run` had to become the last direct child of `.pb-view`, and a test asserts that rather than the CSS (`app/handoffHasAHome.integration.test.tsx`). Worth writing down because the CSS looks correct either way. Related and measured on the shipped bar: **sticky, not fixed, is what makes "it covers nothing" true** — the bar is still in the flow, so at maximum scroll it comes to rest at its natural place with the last content 24px above it, rather than sitting permanently over the end of the page.
- **What a pinned action bar actually costs, measured** (2026-08-20, Hand off at 1280×720 with both docks open): the bar is **56px of a 590px stage — 9.5%** — and the page it sits on is still 3.15 screens tall below the fold, so pinning the action removed a 4.28-screen hunt at a tenth of the surface. Useful the next time somebody weighs a persistent bar against the room it takes.
- **`scroll-padding-block-end` on the scroll container is the other half of a pinned bar**, and it is easy to forget: a browser scrolls a newly focused control just inside the **scrollport**, whose bottom edge is *behind* the bar — so without it, tabbing through a long form lands controls underneath the very bar that is meant to be always-visible. CSS cannot measure the bar, so the value is a stated approximation of its idle height rather than a computed one.

---

## Second pass, 2026-08-28 — how real apps structure an Export menu when there are several exportable things AND several target formats

**Context.** The owner directed: "there should be a submenu, like export -> script,
newsletter, thread, etc -> subdocuments -> target file types" — a project can hold
several documents (Video script, Newsletter, Thread, Article — the same Format family
already named in `menu-ordering-and-command-names.md`'s own fifth pass), each exportable
to several file types (`.txt`/`.md`/`.html`/`.pdf`/`.docx`, per `Format.shipPresets`,
ADR 0143). Before building a menu shaped like the owner's own sketch, this pass checks
whether any real application actually nests a menu three levels deep for this job, or
does something else once a second axis of choice (which document, as well as which
format) appears. Extends this entry's own first-pass finding (§"Does 'the export step'
get a persistent, named home") and `menu-ordering-and-command-names.md`'s general
submenu-depth rules, rather than repeating either.

### The one load-bearing citation: Apple's own HIG says restrict submenus to ONE level

**CONFIRMED, quoted directly from the primary source** (`developer.apple.com/design/human-interface-guidelines/menus`,
fetched 2026-08-28): **"It can be difficult for people to reveal multiple levels of
hierarchical submenus, so it's generally best to restrict them to a single level."** The
same page adds a second, related cap: **"if a submenu contains more than about five
items, consider creating a new menu."** This is a direct, first-party, unambiguous
statement against the owner's own three-level sketch (Export ▸ document ▸ file type is
TWO nested submenu levels below the menu bar) — not a matter of interpretation. No
equivalent explicit NESTING-DEPTH number was found on Microsoft's own Win32 UX guide
(already fully quoted in `menu-ordering-and-command-names.md`) — that page states rules
for WHEN to use a submenu and how to group items inside one, but this pass found no
Microsoft sentence capping how many levels deep a chain of submenus should go, an honest
gap distinct from Apple's explicit rule.

### What real apps with a matching two-axis shape (which thing × which format) actually do — none of them chain three menu levels

**CONFIRMED across every real app checked this pass, converging without exception**:
every application with genuinely MORE than one axis of export choice (what to export,
and in what format) switches from a plain cascading menu to a **flat list** or a
**dialog/window holding both axes at once** — none was found chaining a third menu
level.

- **Google Docs** — `File ▸ Download ▸` is a flat, ONE-level submenu listing every
  target format (`.docx`, `.odt`, `.rtf`, `.pdf`, `.txt`, zipped `.html`, `.epub`) —
  confirmed by direct primary-source description of the menu path. There is only one
  axis here (a Doc holds one document), so this is the studio's own existing
  `File ▸ Export ▸ [preset rows]` shape exactly (`apps/studio/src/app/commands.ts:669-681`,
  today's baseline, confirmed by reading the code) — evidence FOR the one level the
  studio already ships, not evidence for adding a second nested level.
- **Microsoft Word** — `File ▸ Export` is not a cascading submenu at all; it opens
  Word's Backstage full-screen view, which then offers exactly two flat choices
  ("Create PDF/XPS Document," "Change File Type") — each one, selected, opens a further
  PANE inside the same Backstage screen, not a third cascading menu level
  (search-aggregated, converging sources, 2026-08-28). The pattern is the same one this
  entry's own first pass already found for Premiere's Export tab: a bigger surface takes
  over once there is more than one thing to decide, rather than the menu bar growing
  another level.
- **Adobe Illustrator** — `File ▸ Export ▸` is a flat, two-item submenu ("Export As…",
  "Export for Screens…"); EACH of those opens a full DIALOG with its own axes (which
  artboards, which format(s), scale, per-format options) inside that one dialog, not as
  further nested menu levels (Adobe's own Illustrator Help pages, search-aggregated
  2026-08-28). Illustrator's actual two-axis problem — several artboards × several
  target formats — is solved entirely INSIDE one dialog's own tabs/checkboxes, the exact
  shape this entry's first pass already found for Scrivener's Compile and Premiere's
  Export tab.
- **Scrivener's Compile** (already summarized in `research/script-export-pdf-word.md`,
  re-confirmed directly this pass) — `File ▸ Compile…` opens ONE window with three
  panes: Formats on the left, a live preview in the centre, and **which documents/
  contents to include** on the right — again, both axes (format, and which content)
  live inside ONE surface, never as a chain of nested menus.

**The pattern, stated once**: real apps with a genuine two-axis export choice (what ×
how) either (a) collapse to ONE axis in the menu because the app only ever exports ONE
thing at a time (Google Docs — the studio's own current shape), or (b) hold BOTH axes
inside a single dialog/window/full-screen mode, never inside a THIRD nested menu level.
**No real application was found, in this pass or the first pass combined, that ships a
three-level cascading Export submenu** (Export ▸ thing ▸ format) — the owner's own
sketch names a menu shape this pass could not find a single real precedent for, and
Apple's own explicit one-level rule states directly why: "it can be difficult for people
to reveal multiple levels of hierarchical submenus."

### What this means for the studio's own two-axis problem, reported not decided

The studio's real underlying need — a project can hold several documents (Video script,
Newsletter, Thread, Article) and each has its own `Format.shipPresets` list of target
file types — is real and matches the owner's own observation. What the evidence points
to, following the converging pattern above rather than the owner's literal three-level
sketch: **`File ▸ Export ▸` stays ONE flat submenu level**, and the SECOND axis (which
document, when a project holds more than one) is resolved either by (i) Export always
acting on the currently OPEN/active document — the studio's own existing model, and
Google Docs' own model, where there genuinely is no second axis because only one
document is ever "open" at a time — or (ii) if exporting a document OTHER than the
active one is a real, wanted capability, giving it the Illustrator/Scrivener/Premiere
answer: a small dialog or panel that holds the document choice AND the format choice
together, reached by ONE menu row, not by two nested ones. Which of these two the studio
should build is a real product decision this pass does not make — flagged for the owner,
per the standing discovery-not-decision rule — but the MENU-DEPTH half of the owner's
own sketch (three cascading levels) is not what any real precedent checked actually
ships, and Apple's own guideline states directly why real apps avoid it.

### Found along the way

- **The studio's own `menu-ordering-and-command-names.md` already carries the general
  submenu rules** (Microsoft's ≤7-per-group, the ≥3-items-or-collapse floor, Scrivener's
  own nested `File ▸ Back Up ▸` as a real counter-example of ONE level used well) — this
  pass adds the EXPORT-specific, two-axis case that file's own passes did not need to
  answer, and the Apple one-level citation this file's passes had not yet fetched
  directly (`menu-ordering-and-command-names.md` cites Apple's HIG for grouping and
  destructive-row placement, but not this specific submenu-depth sentence).
- **NN/g's "no more than three levels" figure**, found during this pass's initial search
  and deliberately NOT used as the headline citation, governs website information
  architecture (primary/secondary/tertiary navigation), a different UI genre from a
  desktop/web app's menu bar — kept here as a noted, weaker, cross-genre data point
  pointing the same direction (shallower is better), not conflated with Apple's own
  menu-specific rule.
