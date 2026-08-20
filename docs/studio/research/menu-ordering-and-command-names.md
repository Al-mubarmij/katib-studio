# Menu ordering, dangerous rows, and near-identical command names

_Checked 2026-08-20 (F6). Reuse this before searching the web; add to it — with a new date — when something here is re-verified or extended._

_This entry fills a gap the earlier menu survey left. [`../reference/menus-terminology-research-2026-08-17.md`](../reference/menus-terminology-research-2026-08-17.md) compared Katib's menu **contents** against eight apps and proposed a skeleton, and it spotted the "Link source passage" / "Link to source" collision by inspection — but it cites **no published rule** for where dangerous rows go, how groups are separated, or how to name commands that look alike. That is what is checked here. The 2026-08-17 file remains the source for what each app's menu bar actually contains; this one is the source for the rules._

## How are menu items grouped and ordered, and where do separators go?

**Verdict: CONFIRMED, with published numbers — this is one of the most precisely specified areas in any UX guide.**

Microsoft's Win32 UX guide states the rules as a short list, and they are worth having verbatim: **"Organize the menu items into groups of seven or fewer strongly related items"** (submenus count as one item); **"Don't put more than 25 items within a single level of a menu"**; **"Put separators between the groups within a menu"**; **"Within a menu, put the groups in their logical order. If there is no logical order, place the most commonly used groups first"**; and the same rule again for items inside a group ([Microsoft — Win32 UX guide, Menus](https://learn.microsoft.com/en-us/windows/win32/uxguide/cmd-menus)). Apple agrees on the mechanism and is vaguer on the numbers: use separator lines to create visually distinct groups of related items, and put the most frequently used items at the top of a menu ([Apple HIG — Menu Anatomy](https://developers.apple.com/design/human-interface-guidelines/macos/menus/menu-anatomy/)).

Two consequences for a menu the size of Katib's Edit menu, which the 2026-08-17 survey already called "the single largest menu in the app": a group of more than seven strongly-related rows is over the published limit, and the guide's own remedy is named — **"Consider using a submenu if… the submenu is part of a group of more than seven items"**, or if "the items in the submenu are used less frequently than those in the parent menu."

## Where does Delete sit, and how far from Save?

**Verdict: CONFIRMED — Delete does not belong in a File menu at all under the standard organization, and where it does appear it goes LAST, in its own group.**

- **The standard File menu contains no Delete.** Microsoft publishes the standard menu bar structure item by item, and File reads: New · Open… · Close · Save · Save as… · Send to · Print… · Print preview · Page setup · *(recent files)* · Exit. **Delete is in the Edit menu**, and even there it is fenced on both sides by separators: Undo · Redo ⁄ Cut · Copy · Paste ⁄ Select all ⁄ **Delete** ⁄ Find… ([Microsoft, above](https://learn.microsoft.com/en-us/windows/win32/uxguide/cmd-menus)). Note also what the standard File menu does **not** contain anywhere: a Duplicate.
- **In context menus the ordering is fully specified, and Delete is near the end**: primary commands (Open, Run, Play, Print) ⁄ secondary commands ⁄ transfer commands (Cut, Copy, Paste) ⁄ object settings ⁄ **object commands (Delete, Rename)** ⁄ Properties ([Microsoft, above](https://learn.microsoft.com/en-us/windows/win32/uxguide/cmd-menus)).
- **Apple states the destructive rule directly:** potentially destructive items such as Delete or Remove should be listed **at the end of the menu** and identified as destructive — the system can render such an item in red ([Apple HIG — Context menus](https://developer-mdn.apple.com/design/human-interface-guidelines/components/menus-and-actions/context-menus/); [Apple HIG — Menu Anatomy](https://developers.apple.com/design/human-interface-guidelines/macos/menus/menu-anatomy/)).

**For this studio:** Katib's File menu currently ends "… Lock draft… ⁄ Delete "\<title>" · Close" (inventory in the 2026-08-17 file). Delete being last, in its own group, matches both guides exactly — that part is already right and should not be "fixed". What has no published support is Delete sharing a group with **Close**, since one is destructive and one is not.

## Is putting Save next to Duplicate actually a known hazard?

**Verdict: CONFIRMED, and it has the best-documented failure case in desktop software.**

In **OS X 10.7 Lion (2011) Apple removed `Save As…` from the File menu and put `Duplicate` in its place.** The two commands are near-neighbours in meaning and were now near-neighbours in position, and the substitution was disliked enough that Apple partly reversed it in 10.8 Mountain Lion: `Save As…` came back, but **hidden behind the Option key — hold Option and the `Duplicate` row *turns into* `Save As…`** — with the awkward shortcut ⌘⇧⌥S. Coverage at the time noted that many experienced Mac users did not know `Save As…` still existed at all ([Engadget — Get Save As back on Mountain Lion's File menu](https://www.engadget.com/2012-07-29-get-save-as-back-on-mountain-lions-file-menu-easily-and-without.html); [TidBITS — Put Save As Back on the File Menu](https://tidbits.com/2015/11/30/put-save-as-back-on-the-file-menu/); [OS X Daily — Enable "Save As"](https://osxdaily.com/2012/08/27/enable-save-as-os-x-mountain-lion/)).

Two things to take from it. First, the hazard C-049 names is real and not a matter of taste: *save-this* and *make-another-one-of-this* are exactly the pair users conflate, and adjacency makes it worse. Second, **Apple's eventual fix is not one this studio should copy** — collapsing two commands into one slot toggled by a modifier key is precisely the "hidden until you know the trick" pattern that the discoverability evidence in [`focus-and-distraction-free-modes.md`](focus-and-distraction-free-modes.md) argues against. The lesson is *separate them*, not *stack them*.

## Is there published guidance on distinguishing similar command NAMES in one menu?

**Verdict: CONFIRMED — Microsoft publishes four rules that between them cover the whole problem. This appears to be the only design guide that addresses it head-on.**

All four from the same page ([Microsoft — Win32 UX guide, Menus](https://learn.microsoft.com/en-us/windows/win32/uxguide/cmd-menus)):

1. **"Use modifiers as necessary to distinguish between similar commands."** The example given is `Insert row above` / `Insert row below` — the distinguishing word is carried *in the label*, not left to context.
2. **"For pairs of complementary commands, choose clearly complementary names."** Examples: Add/Remove; Show/Hide; Insert/Delete. A pair that is opposite in function should be opposite in wording.
3. **A structural remedy for name pile-ups:** "Consider using a submenu if… **There are three or more commands that begin with the same word. In this case, use that word as the submenu label.**"
4. **"Don't put different menu items that use the same name in multiple categories."** One name, one command, across the whole menu bar — which is the menu-level statement of this project's own ADR 0039 law.

**For this studio, three live applications:**

- The **"Link source passage" vs. "Link to source ▸"** collision the 2026-08-17 survey flagged by instinct now has a rule behind it: rule 1. Its own suggested fix ("Link exact passage…" / "Link section to material") is exactly the modifier-in-the-label remedy, so it can be cited rather than argued.
- **New ▸ · New project ▸ · Add document ▸** are three creation commands in one File menu with two different leading verbs for one idea. Rule 3 is directly on point (three or more commands beginning with the same word → make that word the submenu label), and rule 1 covers the New/Add split.
- **Ellipsis discipline**, from the same page and easy to overlook: **"Indicate a command that needs additional information (including a confirmation) by adding an ellipsis at the end of the label"**, because "the visual cue offered by an ellipsis allows users to explore your software without fear." A row reading `Delete "<title>"` **without** an ellipsis is a promise that it deletes on release; if it raises a confirmation, the label is under-punctuated. Conversely the guide is explicit that opening a window is *not* by itself a reason for an ellipsis — About, Options, Properties and Settings open windows and correctly take none.

## Found along the way

- **"Don't change menu item names dynamically. Doing so is confusing and unexpected."** — with one exception: names built from object names (recent files, window names) may change ([Microsoft, above](https://learn.microsoft.com/en-us/windows/win32/uxguide/cmd-menus)). Katib's menus are full of rows like `Add section after "…"` and `Delete "<title>"`, which fall squarely inside the exception. Worth recording because the headline rule, read alone, looks like it forbids what this studio does everywhere. It does not. **But note the tension with a live proposal:** the finding in [`export-destinations-and-primary-actions.md`](export-destinations-and-primary-actions.md) that Descript's primary button changes `Export` → `Update` by state is the *toolbar* case, not the menu case, and Microsoft's toolbar page separately says "Don't change toolbar button labels dynamically" (already recorded in [`disabled-controls.md`](disabled-controls.md)). If this studio ever wants a state-dependent label, it is choosing Descript's shipped practice over Microsoft's written rule — a defensible choice, but it should be made knowingly.
- **"Avoid menu categories with only one or two menu items. If sensible, consolidate with other menu categories."** ([Microsoft, above](https://learn.microsoft.com/en-us/windows/win32/uxguide/cmd-menus)) — the published rule behind the 2026-08-17 survey's observation that a one-row **Tools** menu "is a smell". Now citable.
- **"Don't have more than 10 menu categories"** and **"Consider eliminating menu bars with three or fewer menu categories"** ([Microsoft, above](https://learn.microsoft.com/en-us/windows/win32/uxguide/cmd-menus)). Katib has four, so it sits just inside the lower bound — relevant if any future pass proposes folding menus together.
- **Microsoft's naming table forbids two words this studio might reach for:** "**Preferences** — Don't use. Use Options instead" and "**Settings** — Don't use as a menu label. Use Options instead" ([Microsoft, above](https://learn.microsoft.com/en-us/windows/win32/uxguide/cmd-menus)). This is **Windows** convention and directly contradicts macOS, where the App menu's row has always been Preferences (now Settings). Katib is a web app with no OS app menu, so neither convention is binding — but FR-U066 (Settings) will have to pick one, and it should pick knowing the two platforms genuinely disagree rather than assuming "Preferences" is universal.
- **Three rows in this studio's menu bar begin with "Save", in three different menus** — `File ▸ Save`, `Edit ▸ Save this line` (the craft drawer's memory) and `View ▸ Save current layout` — found by the guard written for the shipped fix below, not by reading. Judged **not a defect** against the same page: rule 4 forbids the same *name* in two categories, not the same first word, and both of the other two carry their object as a modifier in exactly the form rule 1 asks for. All three mean "keep this named thing for later". Recorded so a later pass does not re-open it as one.
- **No authoritative ordered listing of Google Docs' own File menu was found in this pass** — the page the 2026-08-17 survey cites for Docs' menu bar does not enumerate File's rows, and no first-party Google page does either. So the "what does Docs actually do about Save/Duplicate adjacency" question is **unanswered**, not answered negatively. Docs has no Save at all (it autosaves) and names its duplicate command "Make a copy", which may be why the collision never arises there — but that is inference, not a citation.

## As shipped — F6 step 7, 2026-08-20 (ADR 0050 §6)

C-049's surviving remainder was fixed from this entry alone; no new web research was
needed, which is the corpus doing its job. Everything below is a **label-and-separator**
change in `apps/studio/src/app/commands.ts` — no command added, none removed, no behaviour
touched, and every id (`file.newFromScript.*`, `file.exportProject`) left exactly where it
was, per ADR 0039's rule that a rename is label-only.

**Two separators, each from a rule above.**

| Change | The rule it follows |
| --- | --- |
| `Save` now stands **alone** in its group; `Rename…` · `Duplicate` · `Move to ▸` became their own group | *"Put separators between the groups within a menu"* (Microsoft), and the Save/Duplicate section's own verdict on OS X Lion: **separate them, do not stack them**. Microsoft's published standard File menu contains no Duplicate at all, so the two were never one group by convention. |
| `Delete "<title>"` is **fenced on both sides**; `Close` keeps its own group | The section above flagged this by name: Delete sharing a group with Close *"has no published support"*. Microsoft's standard menu bar fences Delete with separators on both sides (Edit: Select all ⁄ Delete ⁄ Find…); Apple asks for destructive items in their own group. **Apple's stronger form — destructive LAST — is not available here** and the reason is recorded rather than left to be re-derived: `Preferences…` owns the tail of this menu by an earlier decision (N6), and it acts on the studio, not on the document. Fencing is the half this menu can keep. |

**Three renames, each with its rule.**

| Was | Is | The rule it follows |
| --- | --- | --- |
| `New from Script ▸` | **`Add document from Script ▸`** | Rule 1, *"Use modifiers as necessary to distinguish between similar commands"* (`Insert row above` / `Insert row below`). The two routes that make a document now share a stem and differ only by the modifier, and each leading verb keeps one meaning: **New** brings a PROJECT into being, **Add** puts a document into the one you are inside. That is rule 4 applied to the verb — ADR 0039's law one level down. |
| `Save a Project Copy (.ktb)…` | **`Copy this project to a file (.ktb)…`** | Rule 4 / ADR 0039, plus ADR 0047: **this row does not save.** It writes a `.ktb` holding work you have not saved and leaves the document exactly as dirty as it found it, so the word Save on it is the Lion mis-pick in another hat. The new label carries the act and its destination (rule 1). |
| `Add a Project Copy (.ktb)…` | **unchanged, deliberately** | "Add" already means *bring one in* throughout this menu, the act really is additive (fresh ids, nothing overwritten), and the Library's front door ships a button of the same name — one act, one name, on both surfaces. With its partner renamed, the two stopped reading as one sentence with a word swapped, which was the defect. |

**Three things refused, with the reason, so they are not re-argued.**

- **`Export a Project Copy` / `Import a Project Copy`** — the textbook complementary pair (rule 2), and refused: `Export ▸` two groups above already means *one document → one file for another program*, and a second scope for the word would blur exactly the three-promise distinction the 2026-08-17 survey found every comparison app keeping visibly distinct. Rule 1 carried the pair instead.
- **`Open a Project Copy`** — Save's canonical complement, and **untrue here**: `importProject` mints fresh ids, adds to the Library and opens nothing (`StudioProvider.tsx`). A complementary name that lies is worse than a plain one.
- **Rule 3's own remedy** (three commands sharing a leading word → a submenu with that word as its label) — **structurally unavailable**: `Command.menu` is two levels, so `File ▸ Add ▸ document from Script ▸` would need a third. The studio therefore ships a stated exception: three rows begin with "Add", two of which are one deliberate stem-and-modifier pair and the third of which sits four groups away. The exception is data in `apps/studio/src/app/fileMenuNamesAndGroups.test.ts` with what closing it would take, in `patterns.test.ts`'s shape, and the guard fails if the exception ever stops describing anything real.

**The Edit menu's `Link source passage` / `Link to source ▸` collision — the third live application listed above — was NOT taken in this step.** It is a real instance of rule 1 with a wording already proposed by the 2026-08-17 survey, and `commands.ts` carries its own note deferring it as a terminology change. It is left for whoever is given it, with the rule now cited rather than argued.

**Guarded, and proved by breaking it:** `fileMenuNamesAndGroups.test.ts` pins the fences (a hazardous row's neighbours must be separators or the menu edge), the leading-word rule with its one stated exception, that only one row in File says "Save", that both document-making routes share their stem, and that the archive pair stays one group. Putting `Rename…` back into Save's group fails it with the Lion sentence quoted back; the break was reverted.
