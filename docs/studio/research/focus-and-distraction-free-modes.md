# Focus and distraction-free modes

_Checked 2026-08-20 (F6). Reuse this before searching the web; add to it — with a new date — when something here is re-verified or extended._

**Origin.** This entry is a transcription of the C-048 survey done on 2026-08-20, which until now lived only inside one fix-phase file: [`../reference/production-run-2026-08-18-review/FIX-PHASES.md`](../reference/production-run-2026-08-18-review/FIX-PHASES.md), section **"F6 — One obvious way to every surface, and one way back"**, sub-heading *"C-048 is TWO controls, not one"*. It is moved here so a decision can cite the corpus rather than a review artifact — `OPEN-QUESTIONS.md` **A3** (the dock-clearing mode still has no name) points at that file today and can point here instead.

**What the move changed.** The origin file named the products but not the documents, so this pass attached and checked the actual sources. The survey's **conclusion held**, and got stronger — but **two of its details were wrong and are corrected below**: Ulysses' controls are not called "Editor Focus", and Scrivener turns out to ship *both* kinds of control, which the origin file's "nothing surveyed combines both" line did not mention. Both corrections are marked in place rather than quietly rewritten.

## Does a mode that DIMS prose and a mode that HIDES panels belong under one control?

**Verdict: REFUTED for combining them — no surveyed tool puts both jobs on one control, and three vendors independently ship them as two.**

Every tool sorts into one of two jobs, and the tools that do both keep them separate:

- **Dimming prose is text-only and touches no chrome.** iA Writer's Focus Mode dims the editor and leaves bright only the sentence or paragraph the cursor is in; it is a text setting, not a layout one ([iA Writer — Focus Mode](https://ia.net/writer/support/editor/focus-mode), with per-platform pages under it).
- **Ulysses splits the two jobs across two separate settings — but NOT under the names the origin file used.** *(Correction, 2026-08-20.)* The origin file said Ulysses ships a control called **"Editor Focus"** purely to fade the toolbar. The current documentation has no control by that name. What it actually has, as two independent options in the same customization panel, is **Hide Toolbar** — "makes the toolbar fade out" — and **Highlight**, which "can be set to either your current line, sentence, or paragraph. If enabled, the rest of the text is still readable but fades into the background" ([Ulysses — Customize the Editor](https://help.ulysses.app/dive-into-editing/editor-customization-guide)). The chrome-fading behaviour was originally shipped and blogged under the name **Minimal Mode**, which hides the window toolbar on typing or scrolling and dims no text at all ([Ulysses blog — Keep Your Writing Focused Using Minimal Mode](https://blog.ulysses.app/keep-your-writing-focused-using-minimal-mode/), 23 November 2015). **The finding survives the name error intact, and is in fact cleaner than reported: two separately-named, independently-toggled controls, one for chrome and one for text.**
- **Scrivener ships BOTH — as two controls, one nested inside the other.** *(Correction, 2026-08-20.)* Composition Mode is the chrome-clearing mode: "a simple view of the Editor with no visible menus, status bars, Binder, Inspector, docks, or taskbars," reduced to a page on a background with a Control Bar at the bottom that appears only when the pointer goes there. Inside that Control Bar sits a **separate** control named **Focus** (Mac only) which "dims all the text other than the selected option… the current line, sentence, or paragraph" ([Literature & Latte — Distraction-Free Writing with Scrivener](https://www.literatureandlatte.com/blog/distraction-free-writing-with-scrivener)). So the origin file's "nothing surveyed combines both" is **imprecise as written** — Scrivener offers both jobs in one place. It is nonetheless **right on the point that matters**: even the tool that offers both keeps them as two controls with two names, and the text dimmer is a knob *inside* the chrome mode rather than the same switch. Scrivener is a third independent vote for the split, not a counter-example.
- **Word's Focus** hides the ribbon and the status bar, "showing just the Word document itself" — Alt+W, O to turn on, Esc to turn off — and dims no text ([Microsoft — Use a screen reader to explore and navigate Word](https://support.microsoft.com/en-us/office/use-a-screen-reader-to-explore-and-navigate-word-a16a93f4-163f-4f48-a246-78c2573d8953)).
- **VS Code's Zen Mode** "lets you focus on your code by hiding all UI elements, except for the editor, switching VS Code to full screen, and centering the editor," toggled with ⌘K Z, and configurable per element through eight documented keys: `zenMode.hideActivityBar`, `zenMode.hideStatusBar`, `zenMode.hideLineNumbers`, `zenMode.showTabs`, `zenMode.fullScreen`, `zenMode.restore`, `zenMode.centerLayout`, `zenMode.silentNotifications` ([VS Code — User interface](https://code.visualstudio.com/docs/editing/userinterface); the same mode is described as "hide all UI except for the editor area" on [VS Code — Custom Layout](https://code.visualstudio.com/docs/configure/custom-layout)). It dims no text.

**For this studio:** F6 builds a **second** control and leaves the existing Focus lens alone. Focus keeps meaning exactly what it means today — the paragraph dimmer at `focusLens` / `canvas/focus.ts` / `canvas.css`, which touches no docks — and its name already matches that usage. The dock-clearing mode is its own thing. Recorded so the "just make Focus also close the panels" idea is not re-proposed from a blank page. Note the one thing the survey did **not** find any precedent for, and which nobody should invent: a tool that makes the *same* switch do both.

## What should the dock-clearing mode be CALLED?

**Verdict: OPEN — deferred by the owner on 2026-08-20, reason given: harden what is already there first.** Four candidates carried forward with their sources so the choice is not made from scratch.

| Candidate | Where it comes from | Cost |
| --- | --- | --- |
| **Just the page** | The studio's own plain-English voice; the exact words the C-048 finding used | No precedent outside this product — invention, though invention in the house voice rather than in jargon |
| **Composition** | Scrivener's term — the closest tool to this product, and the one *writer-facing* precedent of the four | Unfamiliar to anyone who has not used Scrivener |
| **Full screen** | Common usage | **Collides with the OS meaning** (macOS/browser full screen is a window state, not a panel state) and would need its own reserved-word row to keep the two apart. Note VS Code's `zenMode.fullScreen` defaults to true — even the tools that separate the concepts couple them by default, which is exactly why the word is dangerous |
| **Zen** | VS Code's term, well known to developers | Much less well known to writers, who are this product's users |

**A fifth name surfaced by this pass, not in the origin file: _Minimal_ / "Minimal Mode"** — Ulysses' own shipped name for precisely the chrome-hiding job (source above). It has the same writer-facing pedigree as *Composition*, is plainer English, and does not collide with anything. Added to the list, not ranked.

**Whatever is chosen must be checked against `apps/studio/src/app/vocabulary.test.ts` first (ADR 0039).** That table holds only `reel` and `thread` today, so all five names are currently free — but running the check is the rule, not a formality. A rename is label-only (ids, fields and classes never move), and per D8 a rename needs broader-than-one-user evidence.

## Found along the way: every one of these modes exits with Escape

**Verdict: CONFIRMED, and unanimous across four tools.** This was not what the C-048 survey went looking for, but it is the strongest single convention the sources contain, and it bears directly on F6's other half ("a way back").

- **Scrivener:** "To exit Composition Mode, press the Escape key, or click the Exit Composition Mode button, which is at the far right of the Control Bar." ([L&L, source above](https://www.literatureandlatte.com/blog/distraction-free-writing-with-scrivener))
- **Word:** "To turn off Focus mode, press Esc." ([Microsoft, source above](https://support.microsoft.com/en-us/office/use-a-screen-reader-to-explore-and-navigate-word-a16a93f4-163f-4f48-a246-78c2573d8953))
- **VS Code:** "Double press Esc to exit Zen mode." ([VS Code, source above](https://code.visualstudio.com/docs/editing/userinterface)) — note the *double* press, a deliberate guard so a single Escape can still do its normal editor job.
- **Ulysses:** the toolbar returns on moving the pointer to the top of the window, i.e. reveal-on-approach rather than a keypress ([Ulysses blog, source above](https://blog.ulysses.app/keep-your-writing-focused-using-minimal-mode/)).

Two of the four also keep a **pointer-based** escape hatch (Scrivener's Control Bar on hover at the bottom; Word's and Ulysses' ribbon/toolbar on hover at the top), so Escape is the keyboard route, never the only route. See [`sub-surfaces-and-the-way-back.md`](sub-surfaces-and-the-way-back.md) for the wider question of what Escape means when an app swaps its main surface rather than merely clearing its chrome.

## When panels are hidden, is a visible way back required — and where does it live?

**Verdict: MIXED across vendors, but the measured evidence favours keeping something visible.**

Tools with a persistent rail keep that rail when the panel goes: VS Code's Activity Bar survives hiding the Side Bar, and both are separately togglable from View ▸ Appearance ([VS Code — User interface](https://code.visualstudio.com/docs/editing/userinterface)); Final Cut Pro keeps its toolbar buttons; Scrivener keeps its View button; Obsidian shows an edge expand icon; Notion reveals the sidebar on hovering the edge. Against that, Premiere/After Effects, Word and Figma are **menu-only** — once hidden, the menu is the only route back. The convention is genuinely split, so what breaks the tie is measurement rather than vote-counting: Nielsen Norman Group's study of hidden navigation (n=179) found hidden navigation roughly **halved discoverability** and cost about **39% more time** on desktop ([NN/g — Hamburger Menus and Hidden Navigation Hurt UX](https://www.nngroup.com/articles/hamburger-menus/)).

**For this studio:** the answer is already in-house — the status bar's Shelf and Findings toggles (`EditorPage.tsx`, ADR 0033's one-slot cluster). **Recommended: give Navigator and Properties status-bar toggles in that same cluster, not a new edge rail.** The constraint that comes with it: ADR 0013 caps the status bar at six slots, which is exactly why ADR 0033 counted the existing pair as ONE slot; the same trick applies here, or the budget has to be re-argued in the open.
