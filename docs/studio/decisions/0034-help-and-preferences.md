# 0034 — Help and Preferences: the studio gets a place to explain itself

**Status:** Accepted (2026-08-17, owner) — N6 of the next build sequence.

**Relates to:** ADR 0002 (packs are data; FSD layering) · ADR 0003 (non-modal) · ADR 0004 (honest labelled values) · ADR 0011 (explicit save, no autosave) · ADR 0013 (containers) · ADR 0015 (Two Clocks) · ADR 0021 (packet builders track behaviour) · ADR 0024 (limits versus estimates; preview law) · ADR 0025 (words, data and specs) · ADR 0029 (one project is one video's job) · ADR 0032 (radio rows carrying their own text) · ADR 0033 (right-click, option C).

**Supersedes nothing.** It narrowly revises two things and says so below: where `editorWidth` lives (N1 put it in the editor; it is a preference), and what a view prints permanently.

## Context

Three findings converge on one gap, and the roadmap's N6 row was written from them.

**The studio had no settings surface at all.** `grep -rln "Preferences\|SettingsPage\|SettingsView" apps/studio/src` returned nothing and the command registry had no such row (`reference/menus-terminology-research-2026-08-17.md`, Task 4). Feature Register row `FR-U066` — "settings for reading tempo, appearance, shortcuts, and backups" — had been `candidate`, `Future — unsequenced`, since the 2026-08-12 reconciliation.

**It had no help surface either.** No searchable page, no first-run anything, no sample project (Task 5). `FR-U229` — "in-product help" — was in the same state. N5 shipped a **Help menu** with a deliberately labelled placeholder row ("Studio help — coming in a later phase") precisely so this phase would have somewhere to land.

**And it taught itself entirely through sentences printed permanently beside the thing they describe.** The interaction pass counted **60+ distinct hardcoded instructional sentences**, heavily concentrated in three views — Packaging alone carries ~18 explanatory paragraphs, Captions ~8, on-screen text ~6 (`reference/interaction-qa-2026-08-17.md`, finding 5). Its verdict is precise and is worth quoting in shape rather than in the abstract: each note is well written, factual and sourced, and consistent with the honest-labelled-values law — but the density means a returning writer re-reads paragraphs of citation-backed footnotes every time they open those views, and **not one of them is collapsible, dismissible, or seen-it-hide-it-able**. A footnote is not the fault. Being the *entire* teaching system, with nothing behind it and no path from "I don't understand this" to an answer, is.

The positioning research names what that costs. Against a Google Docs baseline, the honest ledger's largest entry on the wrong side is the learning tax: direct testimony that Scrivener's steep curve is the main reason writers give for not using it, and that Notion users "invest weeks or months… only to feel that the tool is slowing them down" (`reference/creator-needs-positioning-2026-08-17.md`, Q3). It counts **about twenty named concepts** in this studio against Docs' near-zero. Its remedy, drawn from Notion, Scrivener and Canva rather than invented, is **template-first onboarding with pre-populated sample content, not a tutorial widget** — and it observes that this studio already does the zero-to-first-value half by accident of build order (`File ▸ New project ▸ Long video` drops you in writing, learning nothing). What was missing is everything after that first minute.

## Decision

### 1. Two studio WINDOWS, sharing one shell

Preferences and Help are windowed dialogs over whichever screen is showing, built on one `StudioWindow` shell: scrim, panel, title, close, Escape, click-outside, a real focus trap, and the keyboard handed back where it came from.

**Why a window is allowed under ADR 0003.** The non-modal law is about the WRITING: no mode gates a capability, the manuscript is always reachable, posture never hides a panel. These gate nothing, hold no capability, take nothing away, and close on Escape. The **command palette is already exactly this shape** and has been since Phase 1, so this is the studio's own precedent rather than a new exception. Task 4 found the same windowed, categorised surface in all four tools it compared, at every size.

**Why not the Centre.** Two practical reasons. A writer must be able to open Help or Preferences from the **library**, where there is no project and therefore no Centre — and the first person who needs Help is the one who has not made a project yet, which is the whole point of the phase. And ADR 0031 spent a decision establishing that the Centre holds the manuscript plus exactly **one** companion pane; spending that budget on a settings page would spend it on the one thing that is not the writer's work.

They are **not** the same navigation problem inside, and do not share a rail. Preferences is five fixed categories with one panel each — the WAI-ARIA APG **Tabs** pattern, vertical, one tab stop with roving focus, the sibling of the Tree View and Accordion patterns the Navigator already follows. Help is a searchable set of documents — a `nav` of buttons with `aria-current="page"`. Real applications draw the same distinction.

### 2. Preferences: five categories, and nothing invented to fill one

`File ▸ Preferences…` on **⌘,** — there is no application menu here, so the remaining conventions are Windows/Linux's `File ▸ Options` (Scrivener) and `File ▸ Preferences ▸ Settings` (VS Code), and ⌘, is the key all of them use. Its own separator group, because it acts on the STUDIO while everything above it acts on a document or a project. **Enabled in the library**, deliberately.

Task 4's finding decides the shape: a windowed categorised surface is universal past ~6 settings; **Shortcuts is its own category in every one of the four tools and is never folded into General**; Backup is its own where an app has one. What is NOT copied is Premiere's fifteen categories — Ulysses' two is nearer the honest size.

**Every control acts on something that already existed.** Nothing was invented:

- **General — your pace.** Two optional numbers, reading and speaking. See §3.
- **Editor — the writing width**, which is the same state as `View ▸ Editor width` (a second surface on one setting, exactly as a context menu is a second surface on a command), and **what right-click does in the writing**. The latter is the depth probe's own unresolved question given to the writer: overriding right-click over prose destroys the browser's spelling suggestions and "Add to dictionary", which a page cannot recreate, and D2 chose option C (studio menu on a selection, native on a caret) as the default. Option B — always the browser's menu — is now offered, and it costs nothing, because every row in the studio menu also lives on the menu bar, in the palette and on a key. Chrome rows are unaffected either way.
- **Appearance — the theme.** Not a new feature: the vendored Warraq tokens have carried a complete `paper` and `ink` palette from the beginning, and `packages/ui/base.css` has kept the ink half current through **every phase since**, including hand-tuned ink values for all four of N5's depth tokens. What was missing was only the switch — `index.html` hardcodes `data-theme="paper"`, so a maintained half of the design system was unreachable. Paper · Ink · Follow the system, and **"follow the system" is resolved in JS to a real theme** rather than handed to the token file's own `data-theme='auto'` block, which declares the dark palette only and would drop the terracotta accent and the depth tokens in light mode. It follows the OS, re-asked on change, rather than sampling it once.
- **Shortcuts — read-only, and it says so.** Every command that carries a key, grouped by menu path, searchable. It needs no new data: it is a read of the registry the menus are built from. Whether keys become rebindable is outside what was asked (Task 4 says so in as many words) and is not decided here.
- **Backups — facts, and no control at all.** Scrivener's Backup category is the obvious precedent and does not apply: ADR 0011's contract is explicit save plus a crash backup, and a frequency knob is the first brick of an autosave this studio has refused four times. So the category states what actually protects the work — ⌘S writes durably and records a version; a crash copy is written about half a second after you stop typing; reopening offers it back and nothing is ever restored silently — and says plainly what is *not* here and why.

**Deliberately not in the record:** marks defaults (N1 made marks session state on purpose and its boundary says so), density (the vendored `data-density` switch moves tokens this studio's stylesheets barely read, so it would be a control that visibly does nothing), and interface language (`FR-U216` is an owner decision and is not taken here).

**Storage** is best-effort `localStorage`, like the dock widths: a blocked, full or corrupt store falls back to the shipped defaults rather than throwing — this is read at the very first render, so a throw would be a blank screen. Preferences are not part of a document, a project or a `.ktb`; they follow the writer on this machine.

### 3. The writer's own pace, and one ladder for it

`R6` found the gap exactly: the only pace override lived on a runtime `Target`, which needs a minutes goal before a pace has anywhere to live, so **a writer who simply speaks slower than 150 and wants nothing else had nowhere at all to put that**. N3's boundary named `FR-U066` as the row that owns the home and N6 as the phase.

The record is two optional numbers (`PaceDefaults`, `packages/core/src/pace.ts`), and **absence is the default and is a real answer**: a stored copy of 150 would look identical today and be wrong the day a Format changed.

**One resolution point, three rungs, nearest first:** this script's own target override → the writer's studio-wide pace → the Format's labelled clock. It resolves inside `clockTempos`, and every clock in the studio reaches that one function — the status bar's Two Clocks, the Inspector's target readout and its word budget, a marked Short's own m:ss, the derived chapter times, and the files a hand-off writes. That is deliberate and it is the lesson N3 paid for: it shipped a Shorts lens whose header read "0 min run" while its own clips read 0:21 and 0:03, and closed it by making the total a reduction over the parts. Two paces — one for the screen and one for the file — would have been the same defect one level up.

**Neither published figure becomes a new default.** English stays 150, which R6 confirms already sits inside the published 140–160 band (National Center for Voice and Speech via VirtualSpeech; Baruch CUNY). **No Arabic default is introduced at all**: the peer-reviewed reading-aloud figures span 103.8 wpm for Syrian Arabic (Marie, AlSwaiti, Ghanem, Suliman & Natour, *Journal of Language Teaching and Research* 17(1), 2026, 65 speakers, measured in Praat) to ≈141.8 for Jordanian, and that spread is too wide for one number to stand as a silent default. So the window states the band as a **labelled estimate with its citation** and the writer types their own — which is what ADR 0004 requires of an honest proxy, and exactly what N3's boundary refused to let a Shorts phase do in passing.

`PublishContext` gains a `pace`, carried like `labels`, `chapterClock` and `format` — configuration the caller resolves, not a packet input — and the publish builder revision moves with the behaviour, as ADR 0021 requires, because for a writer who has set a pace the bytes change.

### 4. Help: a reopenable page, and a tutorial project

**The reference half is VS Code's**: a real page rather than a popup, reachable any time from `Help ▸ Studio help` and from the palette, never fired once on first launch and gone. A search box narrows a grouped list; the page fills the pane. Search uses the studio's **own** matcher (`findSearchSpans`), which folds Alef variants, Arabic diacritics, Arabic/Persian/Western digits and bidi controls — so a writer typing Arabic into this box gets the Arabic-correct matching Find/Replace and the concordance already give them, rather than a naive `includes`.

**Where the subject is pack DATA, the page reads the pack.** The caption norms, the destination's limits and estimates, the deliverable nodes and the screen-note conventions are all declared in `@katib/packs` and are already what the views render, so Help renders the same fields. A prose copy would drift the first time a pack changed, and drift with nothing enforcing it is precisely what N3 had to write a compiler-backed test to stop.

**The teaching half is Scrivener's:** an **interactive tutorial PROJECT** that teaches by being used, for two types, each by its name: `Help ▸ Open the YouTube video tutorial project` and `Help ▸ Open the Campaign tutorial project` (addendum 6). Both are also on Getting started's page, in the palette, and on a phone in the Library's More and its empty screen. Task 5 compared four ways real apps teach and found this the closest fit to this product's own values; a **guided modal tour is refused**, because ADR 0003 argues against exactly that ceremony and Task 5 reached the same conclusion independently. Q3's remedy — template-first onboarding with pre-populated sample content, from Notion, Scrivener and Canva — is the same finding from the other side.

Its words are **pack DATA**, and its records are made at birth by the studio's own acts (addenda 4 and 6). `ProjectTypeDocumentSeed` gains optional `content` (sections with real bodies, materials, brief values) and `ProjectType` gains `hidden`; `createDocument` gains an optional `DocumentSeedContent`. There is **no tutorial mode**: nothing in the studio can tell this project from one the writer made — same records, same tree, same undo, same Save, deletable like any other. That is the whole design, and it is what lets a writer type over the lesson, mark a Short, delete a section and put it back, with every one of those being the real action. `hidden` keeps it out of `File ▸ New project`, where Scrivener also does not put its own: that menu lists the kinds of production a writer chooses between, and a tutorial is not one. It is a **Long video project in every other respect**, because a tutorial showing a reduced studio would teach a studio that does not exist. One section is **Arabic on purpose**, so a writer meets a right-to-left paragraph on their first day rather than on a deadline.

It **pre-performs nothing the lesson asks for**: no comments, no source links, no packaging, no deliverables. Getting the writer to select a sentence and press the button that appears IS the lesson; doing it for them would leave a page of prose.

### 5. The hardcoded labels: three destinations, one rule each

Removal never precedes its replacement — Help shipped first, in the same commit, and the guard in §6 is what keeps that true afterwards. Each sentence goes to exactly one of three places:

1. **Kept, always visible** — the short qualifier that makes a VALUE honest and sits with that value: "an estimate, not a YouTube number", "40 characters too many", the method line under a derived figure, the caption norms' per-value attributions, "Untimed draft", "A drawing, not the real thing — and never a file". These are ADR 0004's labels and ADR 0024's fourth preview rule. **They are not instruction and they do not move.** One is kept for a stronger reason than its length: the FTC sentence beside "Add a sponsorship line" makes an ACTION honest — a writer who presses that button and reads nothing could reasonably conclude the description IS the disclosure, which is the exact mistake ADR 0024 built the note to prevent.
2. **Moved to Help** — the explanatory paragraph and its citation. Each affected view gains one quiet **"How this works"** link naming the page it opens (VS Code's deep-linked walkthrough idea, without the walkthrough), reached through a small context in `shared/` rather than a callback threaded into nine components' props.
3. **An empty-state line** — text describing what will appear in an empty container, rendered **only while it is empty**. NN/g's rule, in Task 5's citation: a blank container says what will appear and offers the one action that fills it, then gets out of the way when real content exists.

## Consequences

- **`FR-U066` and `FR-U229` move to `shipped`**, each bounded by its evidence: `FR-U066` to the five categories actually built, with shortcuts **read-only** and backups **stating facts with no control**; `FR-U229` to the pages and the tutorial project actually built.
- **`editorWidth` re-homes** from `EditorPage` to `features/preferences`, re-exported so nothing that imported it moved, **keeping its existing localStorage key** — a saved layout already names it there, and rewriting a value on disk to gain a nicer shape is the one thing this codebase does not do.
- **The Brief profile's blurb is shortened** in the pack: the sentence saying what it IS stays on the view, the paragraph about what it is NOT is a Help page. The rule is untouched — nothing gates, nothing reads a brief back.
- **Six view tests changed** and every rule they protected is re-asserted in `helpContent.test.ts`, against the page it moved to. Two were made *stronger* in the process: the preview's placeholder rule is now asserted structurally (the bars are empty) rather than by the caption that described them.
- **Nothing changed about persistence, exports, containers or the packet engine's contract.** ADR 0011 is untouched — still no autosave. ADR 0013's containers are untouched — a window is not a container. The packet engine is unmodified; only its builder revision and one context field moved.

## Not included, deliberately

- **No rebindable shortcuts.** The page shows keys; changing them is a scope question Task 4 explicitly placed outside what was asked.
- **No autosave, backup folder or backup frequency**, for the reason given above.
- **No density switch, no marks defaults, no interface language.**
- **No first-run modal, no tour widget, no checklist, no coach marks.** The tutorial project and the reopenable page are the answer; a blocking overlay would need an exception carved out of ADR 0003 and Task 5 recommends against it on its own evidence.
- **No other seeded project type.** One hidden type exists, the video's. The Campaign's tutorial is of the Campaign's own type and needs none (addendum 6, ruled by the owner on 2026-12-26); a third tutorial is a pack decision with an owner.
- **No help CONTENT for anything unbuilt.** Every page describes shipped behaviour. A Help page is not a place to promise a feature.
- **No external links, no support site, no telemetry.** This is local-first and offline; a Help page that needed the network would be a page that fails.
- **The pace does not become a Format edit.** A writer's pace is theirs; `formats.ts` keeps its own labelled clocks and the writer's number sits above them at read time. Nothing writes a pace into a pack.

## Addendum (2026-08-24) — the Appearance refusals written down, one supersession noted, one dangling reference resolved

The 2026-08-24 boundary audit (ADR 0109 records pass) found three refusals this phase made that its own text never recorded — ADR 0035 §2 even cites one of them ("N6's boundary already refused an accent picker") as an established fact this file nowhere states. Written in: **no custom colour palette, no per-project theme, and no accent-colour picker** — Appearance is the two shipped themes plus follow-the-system, and a colour the writer picks is the first brick of the theming system this studio deliberately does not have. One boundary from the same era is **part-superseded and says so**: "no font setting" held until ADR 0057 (2026-08-21, the owner's own test-feedback pass) made TEXT SIZE the writer's own (View ▸ Text size, mirrored in Preferences ▸ Editor); the type FACES remain one set, not a setting. And one mechanical defect: §5's phrase "the guard in §6" points at a section this file never had — the guard it means is `helpContent.test.ts` (named correctly under Acceptance), which re-asserts every moved sentence against the Help page it moved to.

## Addendum (2026-08-28) — the first paint wears the writer's own theme (register F6 + F7, owner "go")

The theme preference this phase shipped was applied only after React mounted
(`PreferencesProvider`'s effect), while `index.html` hardcodes `data-theme="paper"` —
so a writer using the Ink theme saw a paper-coloured flash on every load. Found by the
2026-08-27 craft audit (register found-item F6), confirmed as the standard
first-paint-theme problem with the standard, well-precedented fix: a tiny inline
script in `<head>` that reads the persisted preference and stamps the attribute
BEFORE first paint. The owner said "go" on 2026-08-28 (register row 59), and per
direction 19 the main session built it directly.

What shipped: the inline head script in `apps/studio/index.html` reads
`localStorage['katib.preferences']`, accepts exactly the three `ThemeChoice` values,
resolves `system` through `matchMedia('(prefers-color-scheme: dark)')` — the same
resolution `resolveTheme` performs — and stamps `document.documentElement.dataset.theme`;
any storage failure paints the shipped default, the same posture `readPreferences`
takes. The provider is untouched and still owns the live value (theme changes, the
system listener, persistence); the script only closes the gap between navigation and
mount. `firstPaintTheme.test.ts` pins the cross-file contract — the script exists in
`<head>`, reads the SAME key `preferences.ts` persists under (extracted from that
file's own source, so a key drift fails the build), and knows the same three choices
and media query.

**F7 closed with it:** the head comment promised a pre-paint dir/lang script "as the
Deewan app does" that never existed. No dir/lang preference exists to read (the UI
chrome is English/LTR; only content goes RTL), so the comment was corrected to the
truth rather than the mechanism invented — and the test asserts the false promise
stays gone.

## Addendum 2 (2026-08-29) — Ink is the shipped default theme (owner ruling)

The owner, while reviewing the first public deployment: "make ink the default in
settings." Shipped in the three homes that must always agree, or a fresh writer sees
one theme flash into another while React mounts: `preferences.ts` `DEFAULT_PREFERENCES.theme`
('paper' → 'ink'), `index.html`'s pre-React `data-theme` stamp, and the head script's
parse fallback. `firstPaintTheme.test.ts` now pins the shared default across all
three files by value, alongside its existing key/choices pins; the preferences
shipped-defaults test records the ruling at its own assertion. The writer's choice is
untouched — Paper and System remain one visit to Preferences away, and a persisted
choice always wins over the default.

## Addendum 3 (2026-08-29) — Help's typographic form, grounded (owner look-pass)

The owner, on the deployed Help window: "different colors of texts, different sizes
for no reason, not grounded and not checked against how actually decent softwares do
it." A grounding pass (research/help-viewer-typography.md — Apple HIG and JetBrains'
own published IDE typography spec, both converging on hierarchy by size/weight with
zero colour differentiation, plus a full audit of Help's shipped roles) found the
true defect was role MISAPPLICATION, not palette chaos, and three fixes shipped:

1. **The page summary wears `w-note`, not `w-sub`** — everywhere else in the studio
   `w-sub` is a 1–3-word category label inside a panel; Help was the one place it
   wrapped a full sentence, producing the small-bold-above-larger-regular inversion a
   reader hits first.
2. **The quote bar's colour is a neutral hairline** (`--w-line-hairline`), not
   `--w-chart-2` — a chart-series token means "series 2" everywhere else; no surveyed
   precedent colours a blockquote rule in a categorical token.
3. **Shortcuts become chips**: `shared/KbdChip.tsx` (`withKbdChips`, the same
   render-time wrap shape as `withPathSeparators`) wraps every ⌘/⌥/⌃/⇧ run in Help's
   prose, fact notes and fact terms as a `<kbd class="w-kbd">` chip — the universal
   kbd convention (GitHub/MDN/Stack Overflow), drawing the same mono token the
   Preferences shortcut table already uses. `patterns.test.ts` carries the census
   row; `helpForm.test.tsx` pins all three fixes at the source.

Confirmed non-defects, checked before recommending (the corpus entry's own record):
`w-card-title` on the rail groups matches the Navigator's tree-section headers, and
the role COUNT itself (6–7) matches what Apple and JetBrains actually ship.

## Addendum 4 (2026-08-30) — the tutorial performs every feature at birth (owner ruling)

The owner overruled §4's "pre-performs nothing" design (2026-08-29): "when I say all
features, I mean ALL features — every one the user can use should already be there in
the tutorial project. It should be an example — how is it different otherwise from the
Help window?" So the tutorial stops teaching by INSTRUCTION and becomes a worked
EXAMPLE — the letter of the Scrivener precedent §4 already cited (a finished, annotated
real project, not a page of "try this now"). The teaching moves INTO the pre-performed
comments (owner's choice at build time).

**The mechanism, the owner's own words:** "run the SAME domain operations a writer's
own hands run, through the store's existing action layer." So the seed DTO is NOT
widened (that was weighed and refused again here). `packages/packs/src/tutorialProject.ts`
still seeds only what `ProjectTypeSeedContent` can carry — six script sections (one per
Video role), one Material, the Brief, plus one role-less seventh section the routine
removes into Cuts. Everything else is PERFORMED at birth: a new
`apps/studio/src/features/session/tutorialSeed.ts` runs the studio's own action closures
(comment, on-screen text, quote card, shot, pronunciation, keep-as-is, breath, emphasis,
held beat, promise setup+payoff, keywords, translation, packaging, teaser, passage link,
take, cut, named version) over the seeded Script, called from
`StudioProvider.createProjectOfType` on `project.tutorial` only and opened clean
afterwards (history reset, saved — the first ⌘Z does nothing). The emphasis mark is the
one act with no headless command; it goes through `editSection({marks})` +
`toggleTextMark`, the exported primitive for exactly that.

**The topic** is the linguistic journey of the word "coffee" (قهوة → kahve → koffie →
coffee), chosen so Arabic appears in the canvas naturally, a real source is worth citing,
and a clean hook/promise/payoff has somewhere for a comment to point. The full Arabic
TRANSLATION is performed too, flagged first-pass per house convention. All prose measured
against `reference/ai-writing-signs.md`.

**The two "test pins" clarified, not moved.** `helpAndPreferences.test.ts`'s
materials-length-1 and reel-count-1 assertions read the BARE seed and stay valid (the
seed still carries exactly one Material and one reel-marked section). The assertion that
actually encoded the old design — "pre-performs nothing" — is REFRAMED in place to prove
the DTO was not widened, and a new `tutorialPerformsAtBirth.test.tsx` (a headless
provider render) asserts every performed record end to end, which also guards
`tutorialSeed.ts`'s `indexOf` anchoring against body drift.

**Shipped, two gated units.** First: the Script as a fully-performed worked example.
Second: the multi-format siblings the ruling also named — a promoted Short (carrying its
own plan — title, hook, cover line, caption) and a derived Newsletter beside the Script
(ADR 0149's `promoteShort`/`newFromScript`), so Deliverables and Packaging show real
per-format differences. The writer lands back on the Script, and the crash backups the
multi-document flow writes are cleared so the fresh tutorial never opens under a spurious
"restore" banner. One real bug the perform-at-birth test caught and fixed: `promoteShort`
resolves the Short-document spec from the project's TYPE through `projectsRef`, which
follows a render effect and is therefore stale in the synchronous seeding flow right after
the project is created — the seeding now syncs it from the repo first. Stated limit: the
AI-writing and Arabic checks are the human-look kind (a person reading the strings against
the catalogs), and the owner's own look-pass on the example's tone (the قهوة-first-named-
wine etymology note included) still closes it.

## Addendum 5 — 2026-08-31: the tutorial's Arabic gains its witness

The owner asked the tutorial to show its Arabic more fully and approved the exact
content before it was seeded: in «Where the word starts», right after the sentence
that says qahwa began as a name for wine, the script now carries the verse that
proves it — Al-A'sha's line from his Mu'allaqa (ودّع هريرة), where قهوة IS wine —
followed by a plain English translation. The bayt is set the classical staggered
way: صدر on its line, عجز stepped left beneath it — the leftward step is leading
whitespace on the عجز line, the owner's own demonstrated mechanism in this editor
(the seed comment marks the spaces as content, not formatting). The attribution
line is the owner's format. The verse was verified against three independent
sources before seeding (aldiwan, poetsgate, she3r — the corpus rule); the owner
cut the draft's extra Arabic sentence and the translation carries no em-dash. The
seed's anchors are untouched — the diacritized قَهْوَةً cannot collide with the bare
قهوة anchor. Sections downstream (captions, teleprompter, the packet) inherit the
verse through the normal derivations; the sample and captures rebuild follows.

## Addendum 6 (2026-12-30) — the Campaign's tutorial, performed at birth

The owner asked on 2026-12-26 for a tutorial of the Campaign, "a solid one": one real job, first a test of the studio and then kept (`reference/copywriting-studio/08-one-real-job.md`). It is Rawa, a coffee roaster that opens in Riyadh: 55 pages in Arabic and English, 9 materials, 14 facts and 65 comments (`09-the-tutorial-campaign.md`).

**The door.** Two tutorials, told apart by the type of project in their names, as Numbers and Pages name a template by what it is. They stand where the one stood.

**What the writer gets.** A Campaign of their own, saved, open on The message, with nothing to undo. It is an ordinary project. Asked for again, a second is made, and the first is left as it is.

**Performed, as addendum 4 has it, by acts that are told the moment.** The video's is made in one sitting, so the store's acts do for it. This job has five weeks behind it: a yes on the 4th, a price on the 6th, a folder on the 5th. The store's acts stamp the minute they are done. So `campaignTutorial.ts` calls the pure functions under those acts, which take the moment as a value. Nothing is written as a finished record: a page that changed since its yes is approved in its old words and then changed, and the studio finds the rest. No screen can say a moment, so nobody can date anything by hand.

**The days.** The opening is the Sunday after the day of birth, and every other day is counted from it, in Riyadh's time. The test makes it on each of the seven weekdays, over the end of a month and over the end of a year.

**Whole or not at all.** It goes into the library through the journal that a copy of a project goes in by. Where any of it fails, all of it is taken out again and the writer is told.

**Fetched when it is asked for,** words and all, in one chunk (ADR 0129). Measured from the press to the words on the page, on this Mac: 0.2 seconds in Chromium at the desk and 0.3 in WebKit, 0.5 and 0.6 on a phone's profile, 0.6 to 1.1 with the processor slowed four times. After 0.3 seconds a passing notice says that it is being made.

**No field was added** to a project or a page for it.
