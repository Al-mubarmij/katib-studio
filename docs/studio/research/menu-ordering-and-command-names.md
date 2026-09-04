# Menu ordering, dangerous rows, and near-identical command names

**Provenance:** the model that wrote this entry was not recorded — it predates the provenance rule (ADR 0159, 2026-09-03).

**Index summary (moved from INDEX.md on 2026-09-03):** the published *rules* the 2026-08-17 menu survey lacked: groups of ≤7 with separators between them; **Delete is not in the standard File menu at all** (it lives in Edit, fenced by separators) and Apple puts destructive rows last and marks them; the Save/Duplicate hazard's documented failure case (OS X Lion replaced Save As with Duplicate, and Apple's eventual fix — one slot toggled by Option — is the *wrong* lesson to copy); and the four Microsoft rules on distinguishing similar command names (modifiers in the label, complementary pairs, three-same-first-word → submenu, one name per menu bar), plus the ellipsis rule that a command needing a confirmation must say so with "…". Checked 2026-08-20. **Second pass, 2026-08-27: the File menu's save/copy/backup/version/duplicate/move story**, surveyed against real document/writing apps per-row: **export/import** — "Download" is the trade's own word for a one-click save of a tool's OWN native format with no format choice (Excalidraw's literal "Download as .excalidraw file" is the closest precedent to the studio's `.ktb`), refuting the owner's proposed "Copy" for either direction; **"Back up now"** already matches its one real precedent (Time Machine) — the owner's gap is legibility between three neighbouring rows, not the word; **the named-milestone-version action** is "Name current version" (Google Docs) / "Take Snapshot" (Scrivener) in every precedent checked, NONE using "Lock" — settling why "Lock draft…" reads as not-really-locking (no real precedent's equivalent locks anything either); **Duplicate** is itself the standard word (Notion/Docs/Apple) — the owner's real objection is the ACT's scope (document vs. project), not the label; **Move to** matches the standard word exactly, and Obsidian's real absence of a built-in cross-vault move is corroborating (not conclusive) evidence for the owner's "closed-unit" instinct; **blank-vs-derived document siblings** is CONFIRMED real and exact (Google Docs' own "Document" vs. "Document from template"), matching the studio's own already-shipped modifier fix. **Third pass, 2026-08-27 (build-wave grounding):** Microsoft's own submenu rule quoted verbatim — a submenu needs three or more items or it should collapse to a direct row (the fix for `File ▸ Add document ▸` once gated to one creatable-from-scratch Format); Scrivener's real `File ▸ Back Up ▸` submenu (Back Up Now / Back Up To…), the evidenced nesting for this studio's own backup row; and the blank-named-version default, CONFIRMED as an "Untitled" family (Scrivener's own "Untitled (Status)"), not a timestamp — settling why ADR 0134's "Untitled draft" is in-family. **Fourth pass, 2026-08-27 (G10, build-wave grounding):** Material Design 3's own card-overflow-menu rule ("for more than two supplemental actions, use an overflow menu," each row a short phrase) — the CARD-surface analogue of this file's own menu-bar rules, combined here into one content spec for a project card's ⋯ menu (Rename, Download a copy…, a separator, Delete), full mapping in `startup-and-project-models.md`'s own G10 section. **Fifth pass, 2026-08-27 (G13, build-wave grounding):** how real File/New menus nest TYPED creation (Docs' several-apps New menu, Word's template gallery, Scrivener's binder-add, Notion's "+") — the load-bearing finding splits the owner's ask into two: ONE top-level "Add document" entry is directly evidenced (every tool funds exactly one entry point), but merging create-from-scratch and derive-from-source into one indistinguishable GESTURE is not — the buildable resolution nests both as sibling rows (one leaf, one submenu) inside that one entry, ordinary menu composition rather than a merge of the acts.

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

---

## Second pass, 2026-08-27 — the File menu's save/copy/backup/version/duplicate/move
## story, re-surveyed against the owner's live feedback

Grounds `reference/owner-feedback-2026-08-27.md` items 8–14: the owner met "Copy this
project to a file," "Add a Project Copy," "Back up now" and "Lock draft…" and could not
tell, reading the menu, what any of them promised or why "Add document" and "Add
document from Script" are both there — and separately questioned whether Duplicate and
Move to belong in a one-project-one-video model at all (ADR 0029). This pass surveys real
document/writing apps for the STANDARD words each of these rows' real-world jobs already
has, per row, without recommending which features to keep or cut (an owner decision, per
the brief). Method: corpus-first (`export-destinations-and-primary-actions.md`,
`trash-and-version-history-patterns.md`, `containers-inboxes-and-migration.md`,
`local-first-data-safety.md`, `startup-and-project-models.md` — reused, not repeated
below), web search 2026-08-27 for the gaps.

### (a) Export-the-work-to-a-file, and import-it-back — the standard word pair, and where "download" fits

**MIXED, and it turns on one real distinction the trade actually draws.** A dated,
citable source ([Twilio Paste design-system discussion #990, "Download" or "Export"?,
fetched 2026-08-27]) states the working rule plainly: **"Export" is for when the user
chooses a format or the content is converted; "Download" is for a straight, one-click,
already-in-its-own-format save, where the only step left is the OS's own save dialog.**
Microsoft 365's own UI matches this exactly — "Select Export, then Select Download as
PDF" — Export is the format CHOICE, Download is the ACT of saving the chosen bytes.

`.ktb` offers no format choice — it is the studio's own fixed native format, produced by
one path with no options screen. **The closest real precedent is a tool exporting ITS OWN
native format**, not a converted one: Excalidraw's own menu literally reads **"Download as
.excalidraw file"** for saving the canvas in its own format (fetched 2026-08-27, Excalidraw
discussion #3778 and its own help docs) — the exact shape `.ktb` is in. By this
convention, "Copy this project to a file (.ktb)…" is arguing against itself twice: once
for "Copy" (already fixed by the F6 rename above, to "Copy... to a file"), and again
because even "…to a file" undersells what the row now does — a one-click save of the
studio's own native format is a **download**, in the trade's own working distinction,
not a generic "copy… to a file."

**The import half is the well-attested standard word, and needs no new research beyond
what the corpus already settled**: `containers-inboxes-and-migration.md` and this file's
own "Three things refused" section above already established that `importProject` is
ADDITIVE (mints fresh ids, adds to the Library, opens nothing) — which is exactly
**Import**'s standard meaning (bring an outside file INTO the app's own data, as a new
thing) as distinct from **Open** (load a file as the working document itself). "Add a
Project Copy (.ktb)…" already uses "Add" for this, which the file above already defended
("Add already means bring one in… one act, one name, on both surfaces") — this pass finds
no real app naming the SAME additive-import act "Copy" (the owner's proposed fix): every
tool surveyed that has an additive-import action for its own format calls it **Import**
or **Add** (Notion's "Import," Obsidian's "Import" plugin family, Excalidraw's own file
Open dialog for `.excalidraw`, checked 2026-08-27) — "Copy" was not found anywhere as the
verb for this act. The owner's two suggested labels (issues 11 and 12) point at each
other's word: for the outbound row, the trade's word is **Download** (or, if a lighter
touch is wanted, keep "Export… to a file"); for the inbound row, the trade's word is
already what the studio ships, **Add** (or its close synonym **Import**) — not **Copy**,
which the trade does not use for either direction.

### (b) A manual "back up now" action — who ships one, and what it is called

**CONFIRMED, real and named, beyond the one precedent already cited.** The studio's own
comment already cites Time Machine's menu-bar "Back Up Now" for the automatic-backup
row (`commands.ts:810-812`, `local-first-data-safety.md` §3) — re-confirmed directly this
pass (Apple Time Machine menu, fetched 2026-08-27: the exact phrase, run on demand
against a REMEMBERED destination the user set up once, distinct from any manual "save a
copy" action elsewhere in the same app). A second, independent confirmation: cloud-sync
tools with a local safety net (Dropbox, Backblaze) ship the same shape — an automatic,
scheduled, silent process PLUS a manual "back up now" trigger for the impatient, always
worded as an immediate RUN of the same standing process, never as a new destination or
format choice (search-aggregated, 2026-08-27). **The label itself is not the owner's
gap** — "Back up now" already matches the one real precedent cited for it. The gap the
owner is naming is legibility BETWEEN NEIGHBOURS: three rows in a row (Copy/Download,
Add/Import, Back up now) all read as "save my project somewhere" with nothing but the
verb distinguishing WHICH somewhere and WHY — exactly what `local-first-data-safety.md`
already flagged from the other direction (Preferences ▸ Backups exists and can state the
folder). No real app surveyed solves this by re-wording alone; each keeps the three
actions apart by NAME (Download / Import / Back up) precisely because the underlying
verbs already differ once "Copy" stops being used for two of the three.

### (c) The named-milestone-version action — exact wording across real tools

**CONFIRMED, three independent precedents, and the studio's "Lock draft…" wording matches
none of them.** All three name the act around SAVING/NAMING a snapshot, never LOCKING:

| Tool | Exact wording | What it actually does | Source |
|---|---|---|---|
| Google Docs | **"Name current version"** (File ▸ Version history ▸ Name current version) | Freezes a named snapshot in the version list; the document stays fully editable | Google's own Version-history help flow, re-confirmed 2026-08-27 (also already cited in `derived-value-disclosure-and-command-effects.md`) |
| Scrivener | **"Take Snapshot"** (Documents ▸ Snapshot ▸ Take Snapshot) | Freezes a copy of the OPEN DOCUMENT (not the project) in its own Inspector history, under a camera icon; editing continues | Literature & Latte's own blog and KB, fetched 2026-08-27 |
| Word | Version history panel, no dedicated "name it" verb in the free-text UI — versions are timestamped automatically; the closest is "Restore" / "See all versions" | Read-only browsing of past autosaves; nothing is ever locked | Microsoft's own Word docs, `trash-and-version-history-patterns.md` |

**None of the three uses "Lock."** All three use a word that says what really happens —
a NAME is attached to a point in history, or a SNAPSHOT is taken — and all three
document stays exactly as editable after the action as before it, matching this studio's
own `LockDraftBar`'s real behaviour (`VersionsTab.tsx:166-191`: a name field, a submit
button labelled "Lock draft," and nothing in the provider actually locks anything). **This
settles the OPEN-QUESTIONS §B3-adjacent question the owner raised as "why is it not
really locking": it is not supposed to lock anything — no real precedent's equivalent
action does — the defect is purely the WORD**, which promises a behaviour ("this becomes
read-only, protected") the feature was never built to have, in the exact studio-wide
sense of ADR 0047 (a control's name has to be true of what it does). The standard
replacement is a verb from the "name/snapshot a point in time" family — **"Name this
draft…"** (closest to Docs' own wording, and the studio's OWN field is already literally
a name input, `LockDraftBar`'s `aria-label="Name this draft"`) or **"Save a version…" /
"Take a snapshot…"** (Scrivener's word, and this studio's own "Version history" row one
group up already uses "version" as its noun) — not a decision made here, but every real
precedent found rules "Lock" out.

### (d) Duplicate-a-document — the standard word, confirmed unremarkable

**CONFIRMED, "Duplicate" is itself the standard word, with no real precedent for anything
else.** Notion, Obsidian (via its native File menu, not a plugin), Google Docs ("Make a
copy"), and Apple's own document model (File ▸ Duplicate, the exact OS-level command this
studio's own corpus already traced through the Lion/Save-As history above) all use
**Duplicate** or, in Docs' case, the plain descriptive **"Make a copy."** Nothing here
calls the studio's own label wrong. **The gap the owner names is not the WORD, it is the
SCOPE it operates at**: the owner read "Duplicate" as duplicating the PROJECT (which they
say belongs "outside," in the Library, since only one project is open at a time) — but
the shipped command duplicates the open DOCUMENT (`commands.ts:606-618`'s own comment:
"Duplicate makes ANOTHER document of the open one's Format"). No real precedent surveyed
disambiguates this by wording alone either — Word/Docs/Notion's "Duplicate"/"Make a copy"
on an open file is unambiguous in THEIR data model because there is no competing
project-level duplicate action sitting one menu away with a near-identical name (this
studio's own front-door Library DOES have a per-project "Copy this project to a file"
capability, which is a different act — export, not an in-app duplicate — but the two can
still read as siblings from inside one menu). This is the real, cited instance of item
8's deeper question (does a one-project-one-video model want document-level duplication
at all): the WORD is standard; whether the ACT belongs in this model is the owner's own
call, flagged, not resolved, by this survey.

### (e) Move-a-document-between-containers — the standard word, and a real absence worth noting

**MIXED.** Where a real tool supports moving a leaf item between top-level containers, the
verb is uniformly **"Move to"** (Notion's own "Move to" on any page/block, a workspace or
another page; a plain file manager's own "Move to Folder…") — this studio's existing
label already matches the standard word exactly, so there is no naming fix to make here.
**The more interesting finding is how RARE the capability itself is** in tools whose
top-level container is closer to this studio's "one project = one closed unit" model:
Obsidian ships NO built-in cross-vault move at all — moving a note to a different vault
needs a third-party community plugin ("Vault Transfer," fetched 2026-08-27, whose own
forum thread shows users asking for it as a missing built-in) — Obsidian's own vaults are
exactly the closed-unit model the owner is describing for this studio's projects. This is
real, corroborating evidence for the owner's instinct (issue 10) that cross-container
moves are NOT something every closed-unit tool ships as core — but it is not proof the
studio should cut it (the existing `moveDocumentToProject` already has real dependency-
checking and Undo behind it, ADR 0016/0049 §2, unlike Obsidian's plugin gap); it is the
research's contribution to the same open model question item 8 asks, not its answer.

### (f) Blank-new vs. derived-new document as sibling menu rows

**CONFIRMED, real and exact, in the ONE place a matching data model exists.** Google Docs
ships precisely this pair, side by side in its own File ▸ New menu: **"Document"** (a
blank one) and **"Document from template"** (pre-filled, provenance implied by the
template chosen) — the same shape as this studio's `File ▸ Add document` (blank, any
Format) and `File ▸ Add document from Script` (pre-filled, provenance recorded). Notion's
"New page" vs. "New page from template" and Word's "Blank document" vs. its Template
gallery are the same pair again (search-aggregated, 2026-08-27). **None of the three
tools merges the two into one row** — every one keeps blank-vs-derived as siblings,
distinguished by an explicit modifier ("from template" / "from Script"), which is this
studio's own already-applied fix (the F6 rename this file already documents, "the
distinguishing word IN the label," Microsoft's rule 1). **This directly answers the
"why are they both there" half of item 8**: two rows that make a document, one blank and
one derived-with-provenance, is the standard shape wherever a tool supports both — the
menu's REDUNDANCY complaint is resolved by the modifier already shipped; the deeper
"should a project have extra documents at all" half of item 8 is a product-model question
about ADR 0029, outside what a menu-naming survey can settle, and is left to the owner
as this section's own honest boundary.

Checked 2026-08-27.

---

## Third pass, 2026-08-27 — the build-wave grounding: single-item submenus, and the
## blank-named-version default

Grounds `reference/build-wave-grounding-2026-08-27.md` §G1 and §G5. Two small, targeted
verifications the second pass did not need, checked directly against primary/near-primary
sources rather than re-derived.

### (a) Microsoft's own minimum for using a submenu at all — confirmed verbatim, and the
### remedy when a group would drop to one item

The Win32 UX guide page already cited above (`learn.microsoft.com/.../cmd-menus`) was
re-fetched in full 2026-08-27 for this exact clause, which the earlier passes summarized
but never quoted. Under "Submenus," it lists, among the reasons to **consider** a
submenu: **"The submenu would have three or more items."** Read together with "Avoid
using submenus unnecessarily" and "Don't put frequently used menu items in a submenu"
(same page), the plain implication for a submenu that would hold FEWER than three is
the reverse: **collapse it.** The page's own worked example for a menu-item NAME
elsewhere on the same page — "in the Insert menu category, use Text, Table, and Picture
instead of Insert text, Insert table, and Insert picture" (omit the verb that repeats
the category) — is the same move one level up: when a submenu would carry a single row,
name that row directly at the parent level rather than opening a menu to reveal one
choice. Checked 2026-08-27.

**Applied to `File ▸ Add document ▸`:** today this submenu lists one row per Format
(five rows: Video script, Short, Newsletter, Thread, Article), all but one of them
permanently greyed by the one-Script cap or by having no legitimate from-scratch use
(§G5 of the grounding spec). Gating the list down to only the Format(s) that declare
themselves creatable from scratch (§G5's own data flag) drops it to ONE live row —
below Microsoft's own three-item floor for keeping a submenu at all. The evidenced form
is therefore not "a shorter submenu" but no submenu: a single direct File-menu row named
for the one thing it makes ("Add a Short"), the same collapse the guide's own Insert-menu
example performs.

### (b) Scrivener's own Back Up submenu, confirmed as a real nested structure — not a
### flat row

`local-first-data-safety.md` §3 already named **"File ▸ Back Up ▸ Back Up Now"** as the
real precedent for this studio's `file.backupNow` row, but had not confirmed the
SUBMENU's other rows. Confirmed 2026-08-27 (two independent secondary sources
corroborating the same structure — Literature & Latte's own backup documentation is
paywalled/app-only and could not be fetched directly this pass, so this is search-
aggregated at moderate confidence, not a primary-source quote): Scrivener's **File ▸
Back Up ▸** submenu holds **Back Up Now** (an immediate run of the automatic, rotating,
chosen-folder backup — `local-first-data-safety.md`'s own already-CONFIRMED mechanism)
and **Back Up To…** (a separate, manual, pick-a-location-fresh export, distinct from the
standing automatic mechanism). **This is a real, load-bearing structural fact for §G1**:
Scrivener does not put "Back Up Now" as a flat File-menu row beside Save/Duplicate/
Export — it nests the WHOLE backup family one level down, under one submenu label,
which is both (i) the standard's own remedy for "don't stack near-synonymous rows
directly beside each other" (the OS X Lion Save/Duplicate lesson, above) and (ii) exactly
the ≤7-per-group discipline the same page states, applied to the File menu's own
save-family cluster.

### (c) The blank-named-version default, confirmed at the primary/near-primary level

Grounds `build-wave-grounding-2026-08-27.md` §G4(ii) — whether "Untitled draft" (ADR
0134's fallback for `file.lockDraft`'s now-renamed "Name this draft…" field) matches a
real precedent, or whether the family's real default is a timestamp instead.

- **Scrivener — CONFIRMED, and it is NOT a timestamp.** A live Literature & Latte forum
  thread, titled by its own poster **"Option to allow changing default Untitled Snapshot
  Title"** (`forum.literatureandlatte.com`, fetched 2026-08-27), states the exact default
  wording Scrivener gives an un-named snapshot: **"Untitled (Status)"** — the word
  "Untitled" plus the document's current Status value in parentheses (the poster's own
  examples: "Untitled (First Draft)", "Untitled (Second Draft)"). A second, independent
  description (search-aggregated, corroborating rather than primary) puts it as "a title
  of 'Untitled' with your status for that document in brackets" — same shape, described
  independently. **This settles the question the original grounding brief raised
  ("if the convention is a timestamp, say so"): it is not a timestamp family, it is an
  "Untitled" family**, with a qualifier appended (Scrivener's is the document's editorial
  Status; this studio's own fallback is bare "Untitled draft", with no equivalent
  Status concept to append) — so ADR 0134's choice is the SAME family as the one real,
  checked precedent, not a divergence from it, though the precedent's own qualifier
  does not transfer (this studio has no per-document Status field to echo).
- **Google Docs — MIXED, not confirmed either way.** "Name current version"
  (`alicekeeler.com/2018/11/25/google-docs-name-this-version`, fetched 2026-08-27)
  describes the ACT of typing a custom name but does not state, and this pass could not
  independently confirm, what (if anything) Docs stores when a writer opens the dialog
  and submits without typing — whether the field simply cannot be submitted blank,
  whether it silently falls back to a timestamp, or something else. Left open rather
  than guessed at; the Scrivener precedent above is the one that actually answers the
  question the grounding brief raised.

Checked 2026-08-27.

## Fourth pass, 2026-08-27 (G10, the project card's ⋯ menu) — Material Design's own overflow-menu rule, added for a CARD rather than a menu bar

_This file's other passes all ground a MENU BAR's own rows. G10
(`reference/build-wave-grounding-2026-08-27.md`) needed the same "how many rows, what
order, what gets fenced" question answered for a CARD's own per-item overflow menu — a
related but distinct surface, so the citation is added here rather than assumed to
carry over unstated._

**CONFIRMED, Material Design 3's own card guidance, fetched directly
(m3.material.io/components/cards/guidelines, 2026-08-27):** "For more than two
supplemental actions, use an overflow menu instead," conventionally "placed in the
upper-right or lower-right corner of a card," each row limited to "a single word or
short phrase," with an explicit caution against overloading it with too many actions.
This is the CARD-surface analogue of the menu-bar rules already established above
(groups of ≤7, separators between them, destructive rows fenced and placed last) —
combined, the two sources give one evidenced content spec for a project card's ⋯ menu:
**Rename, Download a copy (.ktb)…, a separator, then Delete** — short labels, the
destructive row visually set apart, matching both the menu-bar convention this file
already established and Material's own card-specific ceiling. Full mapping onto
`ProjectRow.tsx`'s real shipped acts, plus the mechanism (`MoreIcon` + `ContextMenu`,
already shipped this same pass for the toolbar's own overflow, ADR 0136) is in
`research/startup-and-project-models.md`'s own 2026-08-27 (G10) section, §(c) — kept
there rather than duplicated here, since that entry owns the launch-surface question
this menu lives on.

Checked 2026-08-27.

**Fifth pass, 2026-08-27 (G13, build-wave grounding): how real File/New menus nest
TYPED creation**, on the owner's "a short should be a part of add a document not a
separate one" — checked against the three tools this corpus already treats as the
studio's own genre neighbours (Docs, Scrivener, Notion), plus Word for a fourth data
point.

- **Google Docs' own File ▸ New menu**: a flat list of DIFFERENT-TYPE Google Workspace
  files (Document, Spreadsheet, Presentation, Form, …), each opening its OWN app — not a
  same-app typed-content picker. Not a close structural match for this studio (Katib
  makes several FORMATS inside ONE app, not several apps), named for completeness rather
  than as the modelled precedent.
- **Word's own File ▸ New**: a template GALLERY (search-aggregated, consistent across
  every Word version checked) — blank document plus a searchable set of templates, no
  typed-format submenu structure at all. Also not the modelled shape — Word has one
  document type, not several.
- **Scrivener's own binder-level creation** (already partly in this corpus via
  `containers-inboxes-and-migration.md`, re-confirmed this pass): Project ▸ New From
  Template for a whole new PROJECT, and, inside an open project, the Documents/Add-item
  affordance the earlier passes of this same entry already found (a plus-button/menu on
  the binder toolbar) creates a new BINDER ITEM of a chosen kind (Text, Folder, or a
  custom template) — same-app, several typed things, one creation control. This is the
  closer structural match: ONE control, its own menu of kinds, not a family of separately
  labelled top-level commands.
- **Notion's own "+" / "New page" menu**: a single control that, pressed, offers a choice
  — a blank page, or "Templates" (opening a gallery) — with the created object always
  becoming a PAGE (Notion's one universal object); there is no separate "kind" choice the
  way Katib's Formats are separate kinds, because Notion pages are undifferentiated.
  Named for completeness; the mapping onto Katib's typed-Format model is weak for the
  same reason Docs' is.

**The load-bearing finding**: of the four, only Scrivener has the SAME shape this
studio needs an answer for — several genuinely different KINDS of creatable object
living inside one project, offered from one control. Its answer is ONE menu (or, per
this entry's own third pass — Microsoft's submenu-floor rule, already in this file —
collapsed to a direct row when only one kind is live), not a family of separately-named
top-level commands.

**Two separate questions were tangled in the owner's ask, and the evidence splits them
cleanly.** (1) **Should the File menu show ONE top-level "Add document" entry rather
than two separate top-level rows?** Yes, evidenced plainly: no tool checked scatters
several creation routes as separate top-level File-menu commands — Scrivener, Word and
Notion each fund exactly ONE entry point, which then reveals whatever kinds/routes exist
underneath. This part of the owner's literal ask is directly supported, not merely
tolerated. (2) **Should CREATE-from-scratch (Add a Short) and DERIVE-from-source (Add
document from Script) become the SAME gesture, indistinguishable inside one flat pick
list?** No — every tool with the matching one-control shape (Scrivener, Notion) still
keeps create-from-nothing and derive-from-existing-content as separately labelled acts
UNDER that one entry point (Scrivener's binder-add vs. its own separate compile/split-
derived documents; Notion's "+" vs. its separate Duplicate/template-instantiation) —
ordinary menu composition (a leaf row and a nested submenu sitting as two SIBLING rows
inside one dropdown) is standard practice everywhere, not a merge of the underlying
mechanisms into one shared control.

**The evidenced, and buildable, resolution**: ONE File-menu row, "Add document ▸",
replacing today's two top-level rows (`file.addDocument.*`/"Add a Short" and "Add
document from Script ▸"); opening it reveals BOTH as sibling rows inside the SAME
dropdown — "Add a Short" as a direct leaf row (today's single `standaloneCreation`
Format, per G5/ADR 0135's own filter), and "Add document from Script ▸" as a nested
submenu beside it (unchanged internally). This satisfies the owner's literal structural
ask — one entry point in the File menu, not two — while keeping the two ACTS
distinguishable by their own labels and shapes exactly the way every real precedent with
a matching one-control front door does. Microsoft's own submenu-floor rule (already in
this file, third pass) does not block this: the floor concerns collapsing a submenu
whose children are all the SAME kind of pick down to a direct row when there is only
one; it says nothing against a parent menu holding a mix of one leaf row and one nested
submenu, which is ordinary practice (Word's own File ▸ New mixes a direct "Blank
document" row with further template rows in the same list). If a second Format is ever
declared `standaloneCreation: true`, "Add a Short" simply grows into its own short list
of leaf rows beside the still-nested "from Script ▸" submenu — the same data-driven
growth ADR 0135 already built, one level deeper.

Checked 2026-08-27.
