import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import { describe, expect, it, vi } from 'vitest'
import ts from 'typescript'

// A guard that reads the whole source tree takes seconds when other work shares the
// machine, and the suite's 5-second limit is for tests of behaviour, not for a walk of
// every file (the inefficiency audit of 2026-09-25, findings 4 and 5). This file alone
// gets a longer limit; no other test's limit changes.
vi.setConfig({ testTimeout: 30_000 })

/**
 * THE PATTERN GUARD — one interactive pattern, one implementation.
 *
 * ── WHY THIS EXISTS ────────────────────────────────────────────────────────────
 *
 * ADR 0044 is ten accessibility defects with ONE shape: the studio had already
 * shipped the correct implementation of an interactive pattern somewhere, and a
 * later surface solved the same problem again, worse. Packaging hand-rolled a
 * `role="tablist"` while three docks already shared `TabStrip`. Three surfaces
 * hand-rolled `role="radio"` BUTTONS — which can never have arrow keys, because
 * that behaviour belongs to the browser's native radio widget — while Preferences
 * and Packaging were already using real `<input type="radio">`. Four docks each
 * hand-rolled an `.ed-resizer` splitter with no `tabIndex`, so no keyboard user
 * could reach any of them.
 *
 * None of that was for want of instruction. `CLAUDE.md` says to reuse; the audit's
 * own fix comments cite the WCAG criteria; the shipped components carry headers
 * saying they are the ONE implementation. All of it shipped anyway. Written rules
 * did not hold here and executable ones did, so this is the executable one.
 *
 * ── WHY IT IS A TABLE, AND WHY IT LOOKS LIKE `vocabulary.test.ts` ──────────────
 *
 * Deliberately the same shape as the vocabulary guard beside it, for the reason
 * ADR 0039 records: a guard written for ONE case can only ever catch that case.
 * The reserved-word guard began life hard-coded to `reel`, did its job perfectly,
 * and was structurally incapable of noticing the `thread` collision that arrived
 * next. So the patterns are DATA. Each row names the pattern, the ONE place it may
 * come from, and the finding that closed the second copy. Guarding a new pattern is
 * adding a row.
 *
 * ── HOW IT LOOKS, AND WHAT IT DELIBERATELY DOES NOT SEE ────────────────────────
 *
 * The sources are PARSED, not grepped, and only three node shapes are examined:
 *
 *   · a JSX `role=` attribute with a literal value — the role a browser sees
 *   · a JSX `className=` attribute — tokenised, so one class in a list of three is
 *     found without every combination being listed
 *   · a call whose first argument is the literal `'role'` — `setAttribute('role', …)`,
 *     the one escape hatch that reaches the DOM without going through JSX
 *
 * Three honest limits, stated rather than hidden. A computed role (`role={x}`) cannot
 * be resolved by reading the source and is not seen. A role applied by a stylesheet
 * attribute selector is not markup and is not seen. And a whole component copied
 * wholesale under a new name IS seen — it would carry the same roles — but a
 * component that reimplements the BEHAVIOUR without the roles is not, because there
 * is nothing left to match on. The guard catches the shape the audit actually found
 * ten times, which is a second surface writing the same accessible markup by hand.
 */

interface SharedPattern {
  /** The pattern's name, for the failure message. */
  pattern: string
  /** ARIA roles that mean this pattern. */
  roles: string[]
  /** Class names that mean this pattern, matched token by token. */
  classes: string[]
  /**
   * Object-literal properties that mean this pattern, spelled `prop:value` — for a
   * pattern that is a STYLE rather than markup. Added by F4 for the one hazard whose
   * whole danger is invisible in the source: `visibility: 'hidden'`, which hides a
   * floating menu for a frame AND silently makes it unfocusable.
   */
  styles?: string[]
  /**
   * JSX tag names that mean this pattern on their own, with no attribute needed —
   * added by F5 for the one pattern that is a whole ELEMENT rather than a role, a
   * class or a style: a hand-drawn `<svg>`. Every other row asks "did you spell the
   * accessible shape correctly"; this one asks "did you draw this glyph yourself
   * instead of reusing the one place icons live" (C-054).
   */
  elements?: string[]
  /**
   * The exact string a `event.key === '…'` (or `!==`) comparison is made against —
   * added by ADR 0124 for the one pattern that is neither markup nor a style but a
   * KEYDOWN CONTRACT: a Tab/Shift+Tab focus-wrap. `CommandPalette` and `MobileMenu`
   * both claimed `aria-modal="true"` with no trap behind it; a hand-rolled second
   * `'Tab'` check anywhere outside `useFocusTrap` would be the same defect this
   * unit closed, written a second time.
   */
  keyComparisons?: string[]
  /**
   * The exact literal of a JSX `aria-label=` attribute that means this pattern —
   * added by ADR 0147 for the one pattern whose whole signature is an accessible
   * NAME rather than a role or a class: Google's path-separator recipe is exact
   * markup, `<span aria-label="and then">></span>`, and "and then" is the one
   * literal any hand-rolled copy must write, the way a hand-rolled focus trap
   * must write `'Tab'`.
   */
  ariaLabels?: string[]
  /**
   * JSX attribute names whose PRESENCE means this pattern, whatever the value: added
   * by roadmap D-B6 for the live region, which half the studio's surfaces write with
   * no role at all, as `aria-live="polite"` on an ordinary element.
   */
  attributes?: string[]
  /**
   * A pair of property names a relational comparison is made between, spelled
   * `left:right` (either side order matches) — added by the ADR 0137 addendum for the
   * one pattern that is a MEASUREMENT CONTRACT: a responsive overflow-collapse must
   * ask "does the content overflow its box" by comparing `scrollWidth` against
   * `clientWidth`, the way every hand-rolled focus trap must write its `'Tab'`
   * comparison. That question is the signature this kind watches for.
   */
  propertyComparisons?: string[]
  /**
   * Does this row apply to TEST files too?
   *
   * Test files are skipped by default, and that is right for the ARIA rows: a test
   * legitimately builds `role="tab"` or `.ed-resizer` by hand in order to assert against
   * it. It is wrong for the `<svg>` row, whose whole claim is that a glyph is drawn in
   * exactly one file — a fixture that hand-draws one is a thirty-sixth inline `<svg>`
   * however it is labelled, and a test that needs an icon has a component to import.
   * So that row alone opts in, and the exemption is closed rather than merely stated.
   */
  alsoInTests?: boolean
  /** The ONE place it may come from — quoted back at whoever writes a second copy. */
  from: string
  /** Repo-relative paths that ARE that one place. */
  homes: RegExp[]
  /**
   * Surfaces that carry the pattern WITHOUT being its home, each with the reason.
   *
   * An exception is not a shrug. ADR 0044 fixed the surfaces that were BROKEN and
   * deliberately declined a wider refactor ("no broader radio/tab/resizer refactor"),
   * so a correct-but-separate implementation that predates this guard is a known
   * duplicate, not a live defect — and pretending otherwise would mean either failing
   * the build on working code or quietly widening `homes` until the row guards
   * nothing. Naming it keeps both facts true at once: the copy is recorded, and the
   * THIRTEENTH copy still fails.
   *
   * Every exception is checked to still carry its pattern, so one cannot outlive the
   * code it excuses.
   */
  exceptions?: { path: RegExp; why: string }[]
  /**
   * A file may also carry this pattern when it uses the platform's own control
   * instead of re-describing it with ARIA. Only the radio row has one: a real
   * `<input type="radio">` IS the widget, so a wrapper naming the group around real
   * inputs is correct, not a second copy.
   */
  nativeEscape?: (file: ParsedFile) => boolean
}

const PATTERNS: SharedPattern[] = [
  {
    pattern: 'a tab strip',
    // `tablist` alone would not be enough: PackagingView shipped `role="tab"`
    // buttons and no tabpanel at all, so the missing role is as much the defect as
    // the present one. All three are the pattern.
    roles: ['tablist', 'tab', 'tabpanel'],
    classes: [],
    from: 'TabStrip / TabPanel (pages/editor/TabStrip.tsx) — the full WAI-ARIA Tabs pattern, with aria-controls, roving tabIndex and arrow keys (ADR 0044, finding 1)',
    homes: [/^apps\/studio\/src\/pages\/editor\/TabStrip\.tsx$/],
    exceptions: [
      {
        path: /^apps\/studio\/src\/pages\/preferences\/PreferencesWindow\.tsx$/,
        why: "the Preferences rail is a VERTICAL tab list with its own arrow-key handler, and TabStrip has no orientation prop — reuse needs that prop added first, which is a change to the shared component and therefore its own piece of work, not a silent widening here. It is a complete and correct implementation meanwhile: aria-orientation, aria-controls, one tab stop, roving tabIndex.",
      },
      {
        path: /^apps\/studio\/src\/pages\/editor\/CraftTab\.tsx$/,
        why: "CraftTab already uses TabStrip for the strip itself and reuses its exported tabButtonId/tabPanelId helpers, so its hand-written panel div is correctly paired with the shared strip — half-reuse rather than a second implementation. Closing it means swapping one div for TabPanel.",
      },
    ],
  },
  {
    pattern: 'a single-choice control',
    // `role="radio"` on a BUTTON is the defect itself and has no legitimate use
    // here — a real input needs no role. `radiogroup` is the wrapper, and it is
    // legitimate around real inputs, which is what nativeEscape allows.
    roles: ['radio', 'radiogroup'],
    classes: [],
    from: 'a real <input type="radio"> — the browser\'s own radio widget, which brings arrow-key navigation no button can have — reached through ChipRadioGroup (pages/editor/ChipRadioGroup.tsx) for a chip row, or written directly beside its own inputs (ADR 0044, finding 2)',
    homes: [/^apps\/studio\/src\/pages\/editor\/ChipRadioGroup\.tsx$/],
    // The honest limit of this row, stated rather than discovered later: it asks
    // "is this the real control?", not "is this the only copy of it?". Four surfaces
    // build a native-radio group — ChipRadioGroup plus a vertical-list shape written
    // three times over (Preferences, Packaging, the quote-card chooser) — and all four
    // pass, because all four use a real <input type="radio">. That is exactly what
    // ADR 0044 decided when it fixed the three role="radio" BUTTON groups and left
    // those three alone. A fifth vertical list would pass too. Sharing that shape is
    // a refactor an ADR should call for; using a div where an input belongs is the
    // accessibility defect, and that is what this row stops.
    nativeEscape: (file) => file.hasNativeRadio,
  },
  {
    pattern: 'a menu of commands',
    // One menu across sizes (ADR 0247 point 2): a menu on a phone is the same pattern as a
    // menu on the desk, rendered for a finger, as Apple's UIMenu and Material's menu are
    // each one component. The phone's own menu component was folded into ContextMenu
    // (PH-1), so a menu's list, its rows and its keys have one home (`MenuList`,
    // `MenuRow`, `useMenuWiring`); a phone's placing and framing of them is fetched on a
    // phone (`pages/phone/menuOnAPhone.tsx`, P0). The menu bar is the other home, because
    // a menu BAR's drops and flyouts are its own pattern (APG Menubar), drawn from the
    // same registry in the same row classes.
    roles: ['menu'],
    classes: [],
    from: 'ContextMenu (pages/editor/ContextMenu.tsx) for every menu of commands opened from a button, a right-click, a held row or a create button, on the desk and on a phone; MenuBar (pages/editor/MenuBar.tsx) for the menu bar\'s own drops (ADR 0046; ADR 0247 point 2)',
    homes: [/^apps\/studio\/src\/pages\/editor\/ContextMenu\.tsx$/, /^apps\/studio\/src\/pages\/editor\/MenuBar\.tsx$/],
    exceptions: [
      {
        path: /^apps\/studio\/src\/features\/account\/react\/AccountCorner\.tsx$/,
        why: "the account menu, rebuilt from its own pattern record by ADR 0237 C-2: its rows are the account's name and address above Account settings and Sign out, not registry commands, and it takes its name from its button (APG menu button). Closing it means ContextMenu learning a heading row and a labelled-by name, a change to the shared menu that is its own piece of work.",
      },
      {
        path: /^apps\/studio\/src\/pages\/editor\/ManuscriptMasthead\.tsx$/,
        why: "the Keywords lane picker is a set of menuitemradio choices, one checked, which ContextMenu has no row for; closing it means radio rows in the one menu, a change to the shared menu that is its own piece of work.",
      },
      {
        path: /^apps\/studio\/src\/pages\/editor\/canvas\/FormatMarkControls\.tsx$/,
        why: "the highlight swatches are a row of colour chips, each a menuitemradio named by its colour, laid out as a grid rather than a list of commands; ContextMenu has no chip row, and closing it means one, a change to the shared menu that is its own piece of work.",
      },
    ],
  },
  {
    pattern: 'a floating menu hidden until it is measured',
    // Not markup — a STYLE, and that is exactly why it needed a guard. A menu that
    // measures itself after mounting is `visibility: hidden` for one frame so it is
    // never seen at the wrong place. The cost is invisible in the source: a
    // `visibility: hidden` subtree CANNOT TAKE FOCUS, and `focus()` on one is a
    // silent no-op. `ContextMenu` discovered that and wrote it down; `MenuBar` then
    // shipped the identical defect anyway (F4, C-037 — ArrowDown opened the File menu
    // and left the keyboard behind on the title, measured live). Four files had
    // hand-rolled the same `placed ?? { visibility: 'hidden' }`, and the warning lived
    // in one of them. Now the hazard and its remedy sit together in one module.
    roles: [],
    classes: [],
    styles: ["visibility:hidden"],
    from: "floatingMenuStyle / isPlacedForFocus (shared/floatingMenu.ts) — the style AND the question to ask before focusing anything inside such a menu (F4, C-037)",
    homes: [/^apps\/studio\/src\/shared\/floatingMenu\.ts$/],
  },
  {
    pattern: 'a floating surface measured and placed by its anchor',
    // Not a class: the two custom properties a placed surface takes its place through,
    // caught by the same string sweep. Five files each measured a menu and wrote a place
    // of their own (the menu bar, the button menus, the tooltip, the caret menu, the menu
    // at the pointer and a phone's pull-down), and they disagreed at the window's edges.
    // A file that spells either name is writing a place itself (roadmap D-B5).
    roles: [],
    classes: ['--fm-inline-start', '--fm-block-start'],
    from: 'useFloating / measureFloating / placeFloating (shared/floatingMenu.ts) — one anchor box, one side and alignment, and the flip, slide and fit steps a surface asks for',
    homes: [/^apps\/studio\/src\/shared\/floatingMenu\.ts$/],
  },
  {
    pattern: 'a tree',
    // One tree, the project's (APG Tree View): its rows, their levels, its arrow keys and
    // its type-ahead live in one file. B6 left this row out while the census still found
    // more than one; there is one now (roadmap D-B6).
    roles: ['tree', 'treeitem'],
    classes: [],
    from: 'ProjectTree (pages/editor/ProjectTree.tsx) — the one tree, with its keys (ADR 0046)',
    homes: [/^apps\/studio\/src\/pages\/editor\/ProjectTree\.tsx$/],
  },
  {
    pattern: 'a window or sheet that takes the focus',
    // Three homes, one for each form the platform has: the desk's window, a phone's sheet
    // and a phone's alert. Each holds the focus with `useFocusTrap` and gives it back on
    // closing; a fourth that forgot either is the defect ADR 0124 closed (roadmap D-B6).
    roles: ['dialog', 'alertdialog'],
    classes: [],
    from: "StudioWindow (shared/StudioWindow.tsx) on the desk; Sheet (shared/phone/Sheet.tsx) and Alert (shared/phone/Alert.tsx) on a phone (ADR 0046, ADR 0124, ADR 0247)",
    homes: [
      /^apps\/studio\/src\/shared\/StudioWindow\.tsx$/,
      /^apps\/studio\/src\/shared\/phone\/Sheet\.tsx$/,
      /^apps\/studio\/src\/shared\/phone\/Alert\.tsx$/,
    ],
    exceptions: [
      {
        path: /^apps\/studio\/src\/app\/CommandPalette\.tsx$/,
        why: "the command palette is a search field over a list, with no title bar and no close button, dismissed by Escape or a click outside (the form VS Code and Spotlight share). StudioWindow draws a titled window with a close button. It holds the focus through the same useFocusTrap.",
      },
      {
        path: /^apps\/studio\/src\/pages\/phone\/FullScreen\.tsx$/,
        why: "the frame of a full screen on a phone (Teleprompter, Preview, Side by side, Version history, Cuts): each takes the whole screen with its own bar, as the desk's lenses take the whole window. Sheet is a layer drawn over part of the screen, with a grabber, dragged away; this holds the focus with its own Tab wrap and leaves by its bar's Back and Escape.",
      },
      {
        path: /^apps\/studio\/src\/pages\/phone\/keyboardSheets\.tsx$/,
        why: "the panel that stands in the keyboard's place on a phone: it is the keyboard's height, has no grabber and no close glyph, and its bar's Back and Show keyboard are how it leaves. Sheet is a layer drawn over the screen and dragged between heights.",
      },
      {
        path: /^apps\/studio\/src\/pages\/editor\/materials\/ColumnValues\.tsx$/,
        why: "a column's values, ticked with the table changing behind them (Numbers' Quick Filter): a pop-up under its button that holds no focus, has no title bar, and closes with Escape, a press outside or Tab past its end. StudioWindow stops the page behind it.",
      },
    ],
  },
  {
    pattern: 'a live region',
    // One home for what the app says about an act: the notice. Every other live region
    // here is one of two older, narrower things, and each file that holds one says which:
    // a field's own error, or a readout that changes where it stands. They were written
    // file by file before this row; a new one now has to say why it is not a notice
    // (roadmap D-B6).
    roles: ['status', 'alert', 'log'],
    classes: [],
    attributes: ['aria-live'],
    from: 'NoticeToast (shared/NoticeToast.tsx) — the notice, for anything the app says about an act, and FailedLine there, for a failed act said under its control (ADR 0046, ADR 0237 C-4)',
    homes: [/^apps\/studio\/src\/shared\/NoticeToast\.tsx$/],
    exceptions: [
      {
        path: /^apps\/studio\/src\/pages\/account\/AccountWindow\.tsx$/,
        why: "a field's own message about what was typed in it (role=\"alert\"): a missing entry, a wrong format, a code that does not match. It belongs to its field and goes when the field is put right. The service's own failures in this file are said with FailedLine.",
      },
      {
        path: /^apps\/studio\/src\/pages\/account\/EmailCodeStep\.tsx$/,
        why: "a field's own message about what was typed in it (role=\"alert\"): a missing entry, a wrong format, a code that does not match. It belongs to its field and goes when the field is put right. The service's own failures in this file are said with FailedLine.",
      },
      {
        path: /^apps\/studio\/src\/pages\/account\/SignInWindow\.tsx$/,
        why: "a field's own message about what was typed in it (role=\"alert\"): a missing entry, a wrong format, a code that does not match. It belongs to its field and goes when the field is put right. The service's own failures in this file are said with FailedLine.",
      },
      {
        path: /^apps\/studio\/src\/pages\/editor\/(InspectorTab|HeldBeatForm)\.tsx$/,
        why: "a Held Beat's own error under its duration field, and the line that says its data cannot be edited (role=\"alert\"). Each belongs to the thing it stands under; a notice is the app's, and leaves on its own.",
      },
      {
        path: /^apps\/studio\/src\/pages\/phone\/propertiesSheet\.tsx$/,
        why: "a Held Beat's error under its duration field (role=\"alert\"), and the spoken result of a row moved by its handle, in a line nobody sees (aria-live). The first belongs to its field; the second is drag and drop's own announcement, which has no place in a notice.",
      },
      {
        path: /^apps\/studio\/src\/pages\/editor\/OutlineSheet\.tsx$/,
        why: "the spoken result of a section moved by its handle, in a line nobody sees (aria-live): drag and drop's own announcement, which a notice would show to people who can see the row move.",
      },
      {
        path: /^apps\/studio\/src\/pages\/editor\/find\/(FindView|PhoneFind)\.tsx$/,
        why: "how many places the words typed have, over the list of them (role=\"status\"): a readout that changes where it stands with every letter. What an act did is said with the notice.",
      },
      {
        path: /^apps\/studio\/src\/pages\/editor\/(podcast\/(EpisodesView|PhoneEpisodes|RunOfShow|PhoneRunOfShow)|sets\/(SetView|PhoneSet))\.tsx$/,
        why: "the spoken result of an episode moved in its season, or a part in its run of show, in a line nobody sees (aria-live): drag and drop's own announcement, which a notice would show to people who can see the row move.",
      },
      {
        path: /^apps\/studio\/src\/pages\/editor\/calendar\/(DeskCalendar|PhoneCalendar)\.tsx$/,
        why: "the spoken result of a post moved to another day by the keyboard or the date picker, in a line nobody sees (aria-live): the move's own announcement, said at once. The notice beside it is for Undo.",
      },
      {
        path: /^apps\/studio\/src\/pages\/editor\/materials\/(TablePage|PhoneTable)\.tsx$/,
        why: "how many of a table's rows are shown, and on a phone which one is open (role=\"status\"): a readout over the rows, changed in place by every tick and every step, as Find's count is.",
      },
      {
        path: /^apps\/studio\/src\/pages\/editor\/materials\/(MaterialTable|RecordingPlayer)\.tsx$/,
        why: "why a kept file's rows, or a recording's controls, are not there (role=\"status\"): it stands where they would, for as long as that is so, and nobody pressed anything a notice would answer.",
      },
      {
        path: /^apps\/studio\/src\/pages\/editor\/calendar\/Film\.tsx$/,
        why: "which shot the frame shows, between the two buttons that step through them, as the teleprompter's own count of sections is said. It is read where it stands and changes in place.",
      },
      {
        path: /^apps\/studio\/src\/pages\/editor\/count\/AskPage\.tsx$/,
        why: "the example being asked about, which changes in place after each answer and is read where it stands (ADR 0261).",
      },
      {
        path: /^apps\/studio\/src\/pages\/library\/PhoneLibrary\.tsx$/,
        why: "a search's results, its nothing-found line and the line that says it could not search, on a phone. It is read where it stands and changes in place; a notice would say it somewhere else and take it away.",
      },
      {
        path: /^apps\/studio\/src\/pages\/editor\/notes\/NotebookSidebar\.tsx$/,
        why: "a search's results beside the page, its nothing-found line and the line that says it could not search, as the Library's own. It is read where it stands and changes in place.",
      },
      {
        path: /^apps\/studio\/src\/pages\/editor\/folders\/findPage\.tsx$/,
        why: "the filter's nothing-found line, where the tree's rows were. It is read where it stands and changes in place.",
      },
      {
        path: /^apps\/studio\/src\/pages\/editor\/oldLines\/Lines\.tsx$/,
        why: "the lines found beside the page, how many, its nothing-found line and the line that says it could not search, as the Library's own. It is read where it stands and changes in place.",
      },
      {
        path: /^apps\/studio\/src\/pages\/library\/SearchResults\.tsx$/,
        why: "a search's results, its count, its nothing-found line and the line that says it could not search, on the desk. It is read where it stands and changes in place; a notice would say it somewhere else and take it away.",
      },
      {
        path: /^apps\/studio\/src\/pages\/library\/BackCatalogueImport\.tsx$/,
        why: "an import's result, file by file, under the button that ran it. It is read where it stands and changes in place; a notice would say it somewhere else and take it away.",
      },
      {
        path: /^apps\/studio\/src\/pages\/editor\/brief\/BriefView\.tsx$/,
        why: 'what a file filled in the Brief, under the button that chose it. It is read where it stands and changes in place; a notice would say it somewhere else and take it away.',
      },
      {
        path: /^apps\/studio\/src\/pages\/editor\/publish\/PublishView\.tsx$/,
        why: "a hand-off's outcome under its button, with the file's name and its next act. It is read where it stands and changes in place; a notice would say it somewhere else and take it away.",
      },
      {
        path: /^apps\/studio\/src\/pages\/editor\/publish\/PhonePublish\.tsx$/,
        why: "a hand-off's outcome under its button on a phone, with the file's name and its next act. It is read where it stands and changes in place; a notice would say it somewhere else and take it away.",
      },
      {
        path: /^apps\/studio\/src\/pages\/editor\/terms\/PhoneTerms\.tsx$/,
        why: "what a replaced name changed, document by document, on the word's own page on a phone. It is read where it stands and changes in place, as the desk's is (TermsView); a notice would say it somewhere else and take it away.",
      },
      {
        path: /^apps\/studio\/src\/pages\/editor\/keywords\/PhoneKeywords\.tsx$/,
        why: "what a renamed keyword changed, on the keyword's own page on a phone. It is read where it stands and changes in place, as the desk's is (KeywordBoardView); a notice would say it somewhere else and take it away.",
      },
      {
        path: /^apps\/studio\/src\/pages\/editor\/terms\/termActs\.tsx$/,
        why: 'the sentence of a merge, beside the Merge it is about, as soon as a name is given that another has. It stands while the two share a spelling and goes with the merge; a notice would say it somewhere else and take it away.',
      },
      {
        path: /^apps\/studio\/src\/pages\/editor\/terms\/TermRenameResult\.tsx$/,
        why: "what a replaced name changed, document by document, under the row it was run from or on the name's own page. It is read where it stands and changes in place; a notice would say it somewhere else and take it away.",
      },
      {
        path: /^apps\/studio\/src\/pages\/editor\/keywords\/KeywordBoardView\.tsx$/,
        why: 'what a renamed keyword changed, under the row it was run from. It is read where it stands and changes in place; a notice would say it somewhere else and take it away.',
      },
      {
        path: /^apps\/studio\/src\/pages\/editor\/materials\/actsOnWords\.tsx$/,
        why: 'the words a link is being made from, held on screen until the link is made or cancelled, with its Cancel. It stays as long as the act does; a notice leaves on its own.',
      },
      {
        path: /^apps\/studio\/src\/pages\/editor\/EditorPage\.tsx$/,
        why: "the banner over the page that offers a previous session's unsaved changes, with its two buttons. It stays until one is chosen; a notice leaves on its own.",
      },
      {
        path: /^apps\/studio\/src\/pages\/editor\/FindReplaceBar\.tsx$/,
        why: 'the count of matches inside the Find field, "3 of 9". It is read where it stands and changes in place; a notice would say it somewhere else and take it away.',
      },
      {
        path: /^apps\/studio\/src\/pages\/(editor\/readAloud\/ReadAloudBar|phone\/phoneReadAloud)\.tsx$/,
        why: 'why something is not read aloud (no voice for a language on this device), inside the controls it is about. It stands for as long as it is true; a notice would say it somewhere else and take it away.',
      },
      {
        path: /^apps\/studio\/src\/pages\/(editor\/rehearsal\/RehearsalBar|phone\/phoneRehearsal)\.tsx$/,
        why: 'that a rehearsal\'s clock is paused, beside the time that stopped, or that it records. It stands for as long as it is true; a notice would say it somewhere else and take it away.',
      },
      {
        path: /^apps\/studio\/src\/pages\/editor\/rehearsal\/Recording\.tsx$/,
        why: "three, two, one before a read is recorded, in the teleprompter's own countdown over the script. It is read where it stands as it changes; a notice would cover the words about to be read.",
      },
      {
        path: /^apps\/studio\/src\/pages\/editor\/packaging\/CharacterCount\.tsx$/,
        why: "a field's character count, spoken from a hidden twin only once the writer pauses (GOV.UK's character count). It is read where it stands and changes in place; a notice would say it somewhere else and take it away.",
      },
      {
        path: /^apps\/studio\/src\/pages\/editor\/TeleprompterLens\.tsx$/,
        why: "the teleprompter's countdown, its text size and its section count, each read where it stands as it changes while the script runs. A notice over the reading would cover the words being read.",
      },
      {
        path: /^apps\/studio\/src\/shared\/phone\/controls\.tsx$/,
        why: "a stepper's value between its two buttons, read as it changes. It is read where it stands and changes in place; a notice would say it somewhere else and take it away.",
      },
    ],
  },
  {
    pattern: 'a dock splitter',
    // The class is the reliable half. `role="separator"` is NOT guarded: it is also
    // the menu-divider role, a different and correct use of the same word, and
    // banning it would make this guard fail on code that has nothing wrong with it.
    roles: [],
    classes: ['ed-resizer'],
    from: 'Resizer (pages/editor/Resizer.tsx) — the WAI-ARIA Window Splitter pattern, keyboard-operable and stating its own size (ADR 0044, finding 8)',
    homes: [/^apps\/studio\/src\/pages\/editor\/Resizer\.tsx$/],
  },
  {
    pattern: 'a drawn icon',
    // Before F5, 35 `<svg>` literals were redrawn one-off across 14 files — several
    // of them, by C-054's own inventory, the identical path data copied by hand
    // (a chevron drawn five times, a plus sign drawn twice with a one-pixel drift
    // nobody could see coming). `shared/icons.tsx` is now the one set a glyph is drawn
    // in; every consumer imports a named component instead. The set has a second file
    // for the glyphs only a phone draws (`shared/phone/icons.tsx`, in the same form):
    // a module rides in one chunk, and the desk's entry should not carry them. Another,
    // `shared/onDemand/icons.tsx`, holds the glyphs only a surface fetched on demand draws
    // (S-14's Last edit clock), and `features/sharing/icons.tsx` the ones only a shared
    // project's corner and page draw (S-17), for the same reason.
    roles: [],
    classes: [],
    elements: ['svg'],
    alsoInTests: true,
    from: 'shared/icons.tsx — the studio\'s one icon component set, aria-hidden by default because the NAME belongs to the control wearing the icon, not the glyph (F5, C-054); a glyph only a phone draws goes in shared/phone/icons.tsx, the animal a link visitor shows as in shared/animalIcons.tsx, one only a surface fetched on demand draws in shared/onDemand/icons.tsx, a player\'s in shared/onDemand/playerIcons.tsx, the stopwatch in pages/editor/rehearsal/icons.tsx, the run of show\'s in pages/editor/podcast/icons.tsx, the Preview\'s footage drawings in pages/editor/footageIcons.tsx, Google\'s G in pages/account/icons.tsx, and one only a shared project draws in features/sharing/icons.tsx, in the same form',
    homes: [/^apps\/studio\/src\/shared\/icons\.tsx$/, /^apps\/studio\/src\/shared\/phone\/icons\.tsx$/, /^apps\/studio\/src\/shared\/animalIcons\.tsx$/, /^apps\/studio\/src\/shared\/onDemand\/(playerI|i)cons\.tsx$/, /^apps\/studio\/src\/pages\/editor\/rehearsal\/icons\.tsx$/, /^apps\/studio\/src\/pages\/editor\/podcast\/icons\.tsx$/, /^apps\/studio\/src\/pages\/editor\/footageIcons\.tsx$/, /^apps\/studio\/src\/pages\/account\/icons\.tsx$/, /^apps\/studio\/src\/features\/sharing\/icons\.tsx$/],
  },
  {
    pattern: 'a keyboard-shortcut chip',
    // Help shipped every ⌘-shortcut bare inside its sentences — nothing set ⌘K apart
    // from the words around it (research/help-viewer-typography.md, the owner's own
    // "different sizes for no reason" pass). The chip is the universal <kbd>
    // convention; a second hand-rolled shortcut box would drift from the mono token
    // and hairline the first one draws from.
    roles: [],
    classes: ['w-kbd'],
    from: 'Kbd / withKbdChips (shared/KbdChip.tsx) — inline <kbd> chips in the studio-window stylesheet, drawing the same mono token as the Preferences shortcut table (ADR 0034 addendum 3)',
    homes: [/^apps\/studio\/src\/shared\/KbdChip\.tsx$/, /^apps\/studio\/src\/shared\/studioWindow\.css$/],
  },
  {
    pattern: 'a toolbar',
    // The role is the whole pattern here, because a `role="toolbar"` with no keyboard is
    // a promise the markup does not keep: WAI-ARIA's Toolbar pattern is ONE tab stop
    // plus arrow keys inside it, and the first version of this bar declared the role and
    // shipped nine separate tab stops with no arrows at all (F5's review). A second bar
    // written by hand would declare the same role and forget the same keys.
    roles: ['toolbar'],
    classes: [],
    from: 'FormattingToolbar (pages/editor/canvas/FormattingToolbar.tsx) — the WAI-ARIA Toolbar pattern: one tab stop, Left/Right by UI direction, Home/End, and greyed (aria-disabled) controls kept in the order (F5, C-053). Its phone rendering, KeyboardToolbar (pages/phone/keyboardSheets.tsx), is a lazy split of the SAME implementation, not a second one — FormattingToolbar still computes the roving tab stop and passes it across the lazy boundary as props (ADR 0129, ADR 0247 point 8).',
    homes: [
      /^apps\/studio\/src\/pages\/editor\/canvas\/FormattingToolbar\.tsx$/,
      /^apps\/studio\/src\/pages\/phone\/keyboardSheets\.tsx$/,
    ],
  },
  {
    pattern: 'a focus trap',
    // Not markup, and not a style either — a KEYDOWN CONTRACT. `StudioWindow` shipped
    // the one correct implementation since N6 (ADR 0034); the 2026-08-26 grounding
    // pass found `CommandPalette` and `MobileMenu` both claiming `aria-modal="true"`
    // with no Tab-trap behind it — confirmed live (chromium, the built bundle): two
    // Tab presses walked the palette clean out of its own open modal. `event.key
    // === 'Tab'` is the one literal every hand-rolled wrap needs to write, so it is
    // the signature this row watches for, the same way the style row watches for
    // `visibility: 'hidden'` rather than a class name.
    roles: [],
    classes: [],
    keyComparisons: ['Tab'],
    from: "useFocusTrap (shared/useFocusTrap.ts) — extracted from StudioWindow's own original Tab/Shift+Tab wrap, built on focusableWithin (ADR 0124)",
    homes: [/^apps\/studio\/src\/shared\/useFocusTrap\.ts$/],
    exceptions: [
      {
        path: /^apps\/studio\/src\/pages\/editor\/canvas\/atTrigger\.ts$/,
        why: "not a focus wrap at all: while an inline entry is open (ADR 0145 addendum 3) Tab is one of the snippet convention's two COMMIT keys (VS Code tab-stops' own exit), read beside Enter in the same key handler — focus never moves, nothing is trapped, and Escape exits. With no entry open the plugin never touches Tab. Closing the exception would mean giving the entry a focusable input of its own, which is exactly the panel the inline flow exists to not open.",
      },
    ],
  },
  {
    pattern: 'a tooltip',
    // The role is the whole signature: `role="tooltip"` is the one thing a second
    // hand-rolled hint would have to write, the same way a second focus trap has to
    // write `event.key === 'Tab'`. The class is guarded beside it because a copy that
    // starts by copying the working one would take the stylesheet with it.
    //
    // The gap this closes was the craft audit's single largest finding (G23, owner
    // register row 44): 52 native `title=` attributes on real DOM elements and no
    // tooltip component anywhere, in an app that had already built a command palette, a
    // context menu and its own menu drops. `titleAttribute.test.ts` beside this one
    // guards the OTHER half — that the native attribute does not creep back.
    roles: ['tooltip'],
    classes: ['w-tooltip'],
    from: 'Tooltip (shared/Tooltip.tsx) — the APG tooltip contract (focus as well as hover, Escape, aria-describedby, never focusable) over NN/g\'s delay numbers, positioned by the shared floating machinery (ADR 0142)',
    homes: [/^apps\/studio\/src\/shared\/Tooltip\.tsx$/],
    // No exception is needed for `testTooltip.ts`, and the reason is worth stating
    // rather than leaving to be rediscovered: the probe reaches the bubble through a
    // `querySelector('.w-tooltip')` SELECTOR, and the string sweep tokenises on
    // whitespace, so the token it sees is `.w-tooltip` — a selector, not a class name.
    // Reading the shipped bubble is not writing a second one either way.
  },
  {
    pattern: 'a bound on a list that keeps growing',
    // The owner's own report (register row 37) was that the grows-forever shape
    // "afflicts every Inspector card", so ADR 0140 answered it once — the first rows
    // stand, the rest sit behind one "Show N more" — and the class on that control is
    // the signature. Same honest limit as every row here: a second bounded list written
    // by hand with a DIFFERENT class is not seen; what this stops is the copy that
    // starts by copying the working one.
    roles: [],
    classes: ['ed-list-more'],
    from: 'BoundedList (pages/editor/BoundedList.tsx) — the one accumulating-list bound, with its count, its aria-expanded and its reveal escape hatch in one place (ADR 0140)',
    homes: [/^apps\/studio\/src\/pages\/editor\/BoundedList\.tsx$/],
  },
  {
    pattern: 'a filtering list of choices (the APG combobox + listbox)',
    // Added by ADR 0145, when the "@" menu became the SECOND surface where the writer
    // types and a list narrows under them. The pattern has two legitimate shapes here
    // and they are genuinely different surfaces — a modal dialog with its own search
    // field, and a menu hanging from the caret with no field at all, because the
    // manuscript IS the field — so this row names two homes rather than one, which is
    // the honest reading of "one pattern, one implementation": the CONTRACT (options
    // that are never focused, `aria-activedescendant` naming the active one, arrows
    // and Enter answered by whatever holds the keyboard) is written once per shape and
    // another copy fails the build.
    //
    // The third home is the third shape (ADR 0257 VD-13): a field in a form, which keeps what
    // is typed and also offers names and two acts on them. A dialog's search box keeps
    // nothing, the page's menu has no field, and the browser's own list (`KeywordField`)
    // shows only what the field already says and holds no act. Another such field takes this
    // one's list and keys out of it first.
    //
    // The roles are the whole signature, the same way `role="tooltip"` is above: a
    // hand-rolled autocomplete anywhere else would have to write these three.
    roles: ['combobox', 'listbox', 'option'],
    classes: [],
    from: 'CommandPalette (app/CommandPalette.tsx) for a search over the whole registry in a modal dialog, AtMenu (pages/editor/canvas/AtMenu.tsx) for the caret-anchored menu inside the writing (ADR 0145), or SpeakerField (pages/editor/deliverables/SpeakerField.tsx) for a field that keeps what is typed (ADR 0257 VD-13)',
    homes: [
      /^apps\/studio\/src\/app\/CommandPalette\.tsx$/,
      /^apps\/studio\/src\/pages\/editor\/canvas\/AtMenu\.tsx$/,
      /^apps\/studio\/src\/pages\/editor\/deliverables\/SpeakerField\.tsx$/,
    ],
  },
  {
    pattern: 'a keyword field with its suggestion list',
    // Added by ADR 0228, when a PASSAGE of a Material became the second thing a writer
    // puts a keyword on. The first was a section, in the Inspector's Keywords card, and
    // the field there is a real `<input list>` over a `<datalist>` — the browser's own
    // combobox, so nothing re-describes one with ARIA. Its whole signature is that one
    // element, the way a hand-drawn glyph's is `<svg>`: a second surface that wants
    // "type a word, pick from what exists" would have to write a `<datalist>` of its
    // own, and this row closes that copy before it is written. The shared home carries
    // the chips, the `+ keyword` button, the focus rule and the Enter/Escape contract
    // that keeps Enter on the suggestion list rather than on a form.
    roles: [],
    classes: [],
    elements: ['datalist'],
    from: 'KeywordField (pages/editor/KeywordField.tsx) — the one keyword field, extracted from the Inspector\'s Keywords card when a marked passage became its second caller (ADR 0228)',
    //
    // The second home is a person's name in a comment's one line (C9-7): one value and no chip, so
    // nothing of the keyword field's but the browser's own list, which a phone draws over its keyboard.
    // The third is a place a comic has played (SU-3), one value as well. So are whom a folder is for and what an
    // ad's figure is called (C9-11).
    homes: [/^apps\/studio\/src\/pages\/editor\/KeywordField\.tsx$/, /^apps\/studio\/src\/pages\/editor\/catchUp\/AskFields\.tsx$/, /^apps\/studio\/src\/pages\/editor\/gigs\/PlaceNames\.tsx$/, /^apps\/studio\/src\/pages\/editor\/publish\/Handing\.tsx$/, /^apps\/studio\/src\/pages\/editor\/ads\/AdFacts\.tsx$/],
  },
  {
    pattern: 'a responsive item-collapse (dynamic overflow into a kebab)',
    // Neither markup nor a style — a MEASUREMENT CONTRACT. `FormattingToolbar` shipped
    // the one correct implementation (ADR 0136 addendum: a ResizeObserver resets a
    // hidden-count, a layout effect collapses one trailing item per pass while the
    // content overflows its box, the tucked items land in a "More actions" kebab
    // opening `ContextMenu`); when the status bar became the SECOND surface that
    // collapses instead of clipping (ADR 0137 addendum), the mechanism moved to the
    // shared module and this row closes the third copy. The `scrollWidth`-against-
    // `clientWidth` question is the one literal every hand-rolled copy must ask.
    roles: [],
    classes: [],
    propertyComparisons: ['scrollWidth:clientWidth'],
    from: 'useOverflowCollapse / useKebabMenu (shared/overflowCollapse.ts) — the converging measure loop, the ResizeObserver reset, and the kebab anchor-and-latch, extracted from FormattingToolbar when the status bar became its second consumer (ADR 0136 addendum; ADR 0137 addendum)',
    homes: [/^apps\/studio\/src\/shared\/overflowCollapse\.ts$/],
  },
  {
    pattern: "a path separator's accessible form",
    // The accessible NAME is the whole signature. ADR 0108 standardised the rendered
    // menu-path separator to a spaced `>` and deferred Google's accessible form —
    // `<span aria-label="and then">></span>`, so a screen reader does not read
    // "Menu > Go To > Folders" as "Menu Go To Folders" (Microsoft's own named risk).
    // ADR 0147 built it once; a twelfth hand-rolled copy of the span would have to
    // write this exact label, and that is what this row watches for.
    roles: [],
    classes: [],
    ariaLabels: ['and then'],
    from: "PathSeparator / withPathSeparators (shared/PathSeparator.tsx) — Google's documented accessible path separator: the visible ` > ` wrapped so its accessible name is \"and then\" (ADR 0147, closing ADR 0108's deferred half)",
    homes: [/^apps\/studio\/src\/shared\/PathSeparator\.tsx$/],
  },
]

/** Is this file the ONE place this pattern may come from? */
function isHome(pattern: SharedPattern, relativePath: string): boolean {
  const posix = relativePath.split('\\').join('/')
  return pattern.homes.some((home) => home.test(posix))
}

/** Is this file a named, reasoned exception to this pattern? */
function isException(pattern: SharedPattern, relativePath: string): boolean {
  const posix = relativePath.split('\\').join('/')
  return (pattern.exceptions ?? []).some((e) => e.path.test(posix))
}

/** The trees this guard covers — every tree that can put markup on a writer's screen. */
const ROOTS = ['apps/studio/src', 'packages/ui/src']

function repoRoot(): string {
  // Vitest runs with `apps/studio` as its root; the repo is two levels up.
  return resolve(process.cwd(), '../..')
}

function sourceFiles(dir: string): string[] {
  const out: string[] = []
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry)
    if (statSync(full).isDirectory()) {
      out.push(...sourceFiles(full))
      continue
    }
    if (!/\.tsx?$/.test(entry)) continue
    out.push(full)
  }
  return out
}

const isTestFile = (relativePath: string): boolean => /\.(test|spec)\.tsx?$/.test(relativePath)

interface Use {
  /** What kind of thing was found. */
  kind: 'role' | 'class' | 'style' | 'element' | 'keyComparison' | 'propertyComparison' | 'ariaLabel' | 'attribute'
  /** The role or class name, a `prop:value` style pair, a JSX tag name, the literal
   *  string an `event.key` comparison was made against, the guarded `left:right`
   *  pair of a relational property comparison, or a guarded `aria-label` literal. */
  value: string
  line: number
}

interface ParsedFile {
  relativePath: string
  uses: Use[]
  /** Does this file contain a real `<input type="radio">`? */
  hasNativeRadio: boolean
}

/** The literal text of a JSX attribute value, or null when it is computed. */
function literalValue(attribute: ts.JsxAttribute): string | null {
  const init = attribute.initializer
  if (!init) return null
  if (ts.isStringLiteral(init)) return init.text
  if (ts.isJsxExpression(init) && init.expression) {
    const inner = init.expression
    if (ts.isStringLiteral(inner) || ts.isNoSubstitutionTemplateLiteral(inner)) return inner.text
  }
  return null
}

/**
 * The string an `event.key` comparison was made against, when `keySide` is a
 * `.key` property access (however the receiver is named — `event.key`, `e.key`,
 * `evt.key`) and `literalSide` is the string literal it is compared to. Checked
 * both ways round by the caller, since `'Tab' === event.key` is as valid a way to
 * write the same check as `event.key === 'Tab'`.
 */
function keyComparisonLiteral(keySide: ts.Expression, literalSide: ts.Expression): string | null {
  if (
    ts.isPropertyAccessExpression(keySide) &&
    keySide.name.text === 'key' &&
    ts.isStringLiteral(literalSide)
  ) {
    return literalSide.text
  }
  return null
}

function parseFile(file: string, relativePath: string): ParsedFile {
  const text = readFileSync(file, 'utf8')
  // The script kind must follow the EXTENSION — parsing a `.ts` file as TSX reads
  // its generic arrow functions as JSX tags and mis-parses everything after the
  // first one. The vocabulary guard beside this one learned that the hard way.
  const source = ts.createSourceFile(
    file,
    text,
    ts.ScriptTarget.Latest,
    true,
    file.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
  )
  const uses: Use[] = []
  let hasNativeRadio = false

  const lineOf = (node: ts.Node): number =>
    source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1

  const walk = (node: ts.Node): void => {
    // A whole JSX element IS the pattern for the `elements` rows — no attribute to
    // read, just the tag name a second `<svg>` would be written with.
    if (
      (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) &&
      ts.isIdentifier(node.tagName)
    ) {
      uses.push({ kind: 'element', value: node.tagName.text, line: lineOf(node) })
    }
    if (ts.isJsxAttribute(node) && ts.isIdentifier(node.name)) {
      const name = node.name.text
      if (GUARDED_ATTRIBUTES.includes(name)) uses.push({ kind: 'attribute', value: name, line: lineOf(node) })
      const value = literalValue(node)
      if (value !== null) {
        if (name === 'role') uses.push({ kind: 'role', value: value.trim(), line: lineOf(node) })
        if (name === 'className') {
          for (const token of value.split(/\s+/).filter(Boolean)) {
            uses.push({ kind: 'class', value: token, line: lineOf(node) })
          }
        }
        // A native radio is the platform's own widget, not a hand-rolled copy of it.
        if (name === 'type' && value === 'radio') hasNativeRadio = true
        // A guarded accessible name, for the `ariaLabels` rows (ADR 0147): only the
        // literals a row actually watches for are recorded — most aria-labels are
        // ordinary control names and mean no pattern at all.
        if (name === 'aria-label' && GUARDED_ARIA_LABELS.includes(value)) {
          uses.push({ kind: 'ariaLabel', value, line: lineOf(node) })
        }
      }
    }
    // The one escape hatch out of JSX: `element.setAttribute('role', 'tab')` — and
    // the same hatch for a guarded accessible name, `setAttribute('aria-label', …)`.
    if (ts.isCallExpression(node) && node.arguments.length >= 2) {
      const [first, second] = node.arguments
      if (
        first && second &&
        ts.isStringLiteral(first) && first.text === 'role' &&
        ts.isStringLiteral(second)
      ) {
        uses.push({ kind: 'role', value: second.text.trim(), line: lineOf(node) })
      }
      if (
        first && second &&
        ts.isStringLiteral(first) && first.text === 'aria-label' &&
        ts.isStringLiteral(second) && GUARDED_ARIA_LABELS.includes(second.text)
      ) {
        uses.push({ kind: 'ariaLabel', value: second.text, line: lineOf(node) })
      }
    }
    // An object-literal property, for the style rows: `{ visibility: 'hidden' }`.
    // Matched wherever it is written — a JSX `style=`, a `const`, a returned object —
    // because the hazard is the VALUE, not the place it is spelled.
    if (
      ts.isPropertyAssignment(node) &&
      (ts.isIdentifier(node.name) || ts.isStringLiteral(node.name)) &&
      (ts.isStringLiteral(node.initializer) ||
        ts.isNoSubstitutionTemplateLiteral(node.initializer))
    ) {
      const pair = `${node.name.text}:${node.initializer.text}`
      if (GUARDED_STYLES.includes(pair)) uses.push({ kind: 'style', value: pair, line: lineOf(node) })
    }
    // A keydown-contract comparison — `event.key === 'Tab'` or `'Tab' !== event.key`,
    // whichever side the literal is written on. This is the ONE literal every
    // hand-rolled focus trap needs (StudioWindow's original implementation wrote it
    // as `event.key !== 'Tab'`), so it is the signature the `keyComparisons` rows
    // watch for — the keydown equivalent of the style row's `visibility: 'hidden'`.
    if (ts.isBinaryExpression(node)) {
      const op = node.operatorToken.kind
      if (op === ts.SyntaxKind.EqualsEqualsEqualsToken || op === ts.SyntaxKind.ExclamationEqualsEqualsToken) {
        const literal = keyComparisonLiteral(node.left, node.right) ?? keyComparisonLiteral(node.right, node.left)
        if (literal !== null) uses.push({ kind: 'keyComparison', value: literal, line: lineOf(node) })
      }
      // A relational comparison between two guarded property names — added by the ADR
      // 0137 addendum for the overflow-collapse row: `x.scrollWidth > y.clientWidth`
      // is the one question every hand-rolled dynamic overflow must ask, whichever
      // side each property is written on and whichever relational operator carries it.
      const relational =
        op === ts.SyntaxKind.GreaterThanToken ||
        op === ts.SyntaxKind.LessThanToken ||
        op === ts.SyntaxKind.GreaterThanEqualsToken ||
        op === ts.SyntaxKind.LessThanEqualsToken
      if (
        relational &&
        ts.isPropertyAccessExpression(node.left) &&
        ts.isPropertyAccessExpression(node.right)
      ) {
        const forward = `${node.left.name.text}:${node.right.name.text}`
        const backward = `${node.right.name.text}:${node.left.name.text}`
        const guarded = GUARDED_PROPERTY_COMPARISONS.find((p) => p === forward || p === backward)
        if (guarded) uses.push({ kind: 'propertyComparison', value: guarded, line: lineOf(node) })
      }
    }
    // A string carrying a guarded class outside a `className=` attribute —
    // `classList.add('ed-resizer')`, a `cn()` argument, a className built by hand.
    // Template CHUNKS count too, because `` `ed-resizer--${edge}` `` is how a copy of
    // the splitter would most naturally be spelled.
    const chunks: string[] =
      ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)
        ? [node.text]
        : ts.isTemplateExpression(node)
          ? [node.head.text, ...node.templateSpans.map((span) => span.literal.text)]
          : []
    for (const chunk of chunks) {
      for (const token of chunk.trim().split(/\s+/).filter(Boolean)) {
        if (isGuardedClass(token)) uses.push({ kind: 'class', value: token, line: lineOf(node) })
      }
    }
    ts.forEachChild(node, walk)
  }
  walk(source)
  return { relativePath, uses, hasNativeRadio }
}

/** Every class any row guards — so the string sweep knows what to look for. */
const GUARDED_CLASSES = PATTERNS.flatMap((p) => p.classes)

/** Every `prop:value` any row guards, for the style sweep. */
const GUARDED_STYLES = PATTERNS.flatMap((p) => p.styles ?? [])

/** Every `left:right` property pair any row guards, for the comparison sweep. */
const GUARDED_PROPERTY_COMPARISONS = PATTERNS.flatMap((p) => p.propertyComparisons ?? [])

/** Every `aria-label` literal any row guards, for the accessible-name sweep. */
const GUARDED_ARIA_LABELS = PATTERNS.flatMap((p) => p.ariaLabels ?? [])

/** Every attribute name any row guards by its presence. */
const GUARDED_ATTRIBUTES = PATTERNS.flatMap((p) => p.attributes ?? [])

/**
 * A class token belongs to a guarded pattern when it IS the base class or one of its
 * BEM modifiers. The modifier half matters more than the base: a second splitter would
 * be written `ed-resizer--start`, not a bare `ed-resizer`.
 */
function isGuardedClass(token: string): boolean {
  return GUARDED_CLASSES.some((base) => token === base || token.startsWith(`${base}--`))
}

/**
 * Does this use belong to this pattern? A class matches its own modifiers too
 * (`ed-resizer--start` is an `ed-resizer`), because a second copy would spell the
 * modifier, not the base.
 */
function matches(pattern: SharedPattern, use: Use): boolean {
  if (use.kind === 'role') return pattern.roles.includes(use.value)
  if (use.kind === 'style') return (pattern.styles ?? []).includes(use.value)
  if (use.kind === 'element') return (pattern.elements ?? []).includes(use.value)
  if (use.kind === 'keyComparison') return (pattern.keyComparisons ?? []).includes(use.value)
  if (use.kind === 'propertyComparison')
    return (pattern.propertyComparisons ?? []).includes(use.value)
  if (use.kind === 'ariaLabel') return (pattern.ariaLabels ?? []).includes(use.value)
  if (use.kind === 'attribute') return (pattern.attributes ?? []).includes(use.value)
  return pattern.classes.some((c) => use.value === c || use.value.startsWith(`${c}--`))
}

interface Offence {
  relativePath: string
  line: number
  found: string
  pattern: SharedPattern
}

function offencesIn(file: ParsedFile): Offence[] {
  const found: Offence[] = []
  const inTest = isTestFile(file.relativePath)
  for (const pattern of PATTERNS) {
    if (inTest && pattern.alsoInTests !== true) continue
    if (isHome(pattern, file.relativePath)) continue
    if (isException(pattern, file.relativePath)) continue
    if (pattern.nativeEscape?.(file)) continue
    for (const use of file.uses) {
      if (!matches(pattern, use)) continue
      found.push({
        relativePath: file.relativePath,
        line: use.line,
        found:
          use.kind === 'role'
            ? `role="${use.value}"`
            : use.kind === 'style'
              ? `{ ${use.value.replace(':', ": '")}' }`
              : use.kind === 'element'
                ? `<${use.value}>`
                : use.kind === 'keyComparison'
                  ? `event.key === '${use.value}'`
                  : use.kind === 'propertyComparison'
                    ? `.${use.value.split(':')[0]} measured against .${use.value.split(':')[1]}`
                    : use.kind === 'ariaLabel'
                      ? `aria-label="${use.value}"`
                      : use.kind === 'attribute'
                        ? `${use.value}=`
                        : `.${use.value}`,
        pattern,
      })
    }
  }
  return found
}

function everyFile(): ParsedFile[] {
  const root = repoRoot()
  const files: ParsedFile[] = []
  for (const relativeRoot of ROOTS) {
    for (const file of sourceFiles(join(root, relativeRoot))) {
      files.push(parseFile(file, relative(root, file)))
    }
  }
  return files
}

describe('one pattern, one implementation (ADR 0044)', () => {
  it('no surface hand-rolls a pattern the studio already ships', () => {
    const offences = everyFile().flatMap(offencesIn)
    // The failure names the file, the line, what it found AND where that pattern is
    // supposed to come from — so whoever trips it reads the answer rather than
    // re-deriving it from the ADR.
    // De-duplicated: a hand-written `className="ed-resizer"` is seen twice, once as
    // the JSX attribute and once by the string sweep that catches `classList.add`.
    // Two routes to the same defect is the coverage working; printing it twice is not.
    expect([
      ...new Set(
        offences.map(
          (o) => `${o.relativePath}:${o.line} — ${o.found} · ${o.pattern.pattern} comes from ${o.pattern.from}`,
        ),
      ),
    ]).toEqual([])
  })

  it('names every pattern exactly once, so the table cannot itself hold a collision', () => {
    // The guard that guards the guard, the same one the vocabulary table carries:
    // two rows claiming one role would make the failure message a coin toss.
    const names = PATTERNS.map((p) => p.pattern)
    expect(names).toEqual([...new Set(names)])
    const roles = PATTERNS.flatMap((p) => p.roles)
    expect(roles).toEqual([...new Set(roles)])
    const styles = PATTERNS.flatMap((p) => p.styles ?? [])
    expect(styles).toEqual([...new Set(styles)])
    // Elements were left out of this check when the `<svg>` row was added, so a second
    // row claiming 'svg' would have passed and made its failure message a coin toss —
    // the very thing the three checks above exist to stop.
    const elements = PATTERNS.flatMap((p) => p.elements ?? [])
    expect(elements).toEqual([...new Set(elements)])
    // Same reasoning for `keyComparisons`, added by ADR 0124: two rows claiming
    // `'Tab'` would make the focus-trap failure message a coin toss too.
    const keyComparisons = PATTERNS.flatMap((p) => p.keyComparisons ?? [])
    expect(keyComparisons).toEqual([...new Set(keyComparisons)])
    // And for `propertyComparisons` (ADR 0137 addendum), for the same coin-toss reason.
    const propertyComparisons = PATTERNS.flatMap((p) => p.propertyComparisons ?? [])
    expect(propertyComparisons).toEqual([...new Set(propertyComparisons)])
    // And for `ariaLabels` (ADR 0147), for the same coin-toss reason again.
    const ariaLabels = PATTERNS.flatMap((p) => p.ariaLabels ?? [])
    expect(ariaLabels).toEqual([...new Set(ariaLabels)])
    // And for `attributes` (roadmap D-B6).
    const attributes = PATTERNS.flatMap((p) => p.attributes ?? [])
    expect(attributes).toEqual([...new Set(attributes)])
    for (const pattern of PATTERNS) {
      expect(pattern.from.length).toBeGreaterThan(0)
      expect(pattern.homes.length).toBeGreaterThan(0)
      expect(
        pattern.roles.length +
          pattern.classes.length +
          (pattern.styles ?? []).length +
          (pattern.elements ?? []).length +
          (pattern.keyComparisons ?? []).length +
          (pattern.propertyComparisons ?? []).length +
          (pattern.ariaLabels ?? []).length +
          (pattern.attributes ?? []).length,
      ).toBeGreaterThan(0)
      for (const exception of pattern.exceptions ?? []) {
        // An excuse with no reason is just a hole with better manners.
        expect(exception.why.length).toBeGreaterThan(40)
      }
    }
  })

  it('every exception still carries the pattern it was written for', () => {
    // This is what stops an exception becoming a permanent hole. The moment
    // PreferencesWindow reaches for a TabStrip that grew an orientation prop, or
    // CraftTab swaps its div for TabPanel, the excuse below stops being true and THIS
    // test fails — telling whoever did the work to delete the row, rather than leaving
    // a licence behind that would wave a fresh hand-rolled copy straight through.
    const files = everyFile()
    for (const pattern of PATTERNS) {
      for (const exception of pattern.exceptions ?? []) {
        const excused = files.filter((f) => exception.path.test(f.relativePath))
        expect(excused.length, `${pattern.pattern}: exception names a file that is gone`).toBeGreaterThan(0)
        const stillCarries = excused.some((f) => f.uses.some((use) => matches(pattern, use)))
        expect(
          stillCarries,
          `${pattern.pattern}: the exception for ${exception.path.source} is stale — that surface no longer hand-rolls the pattern, so DELETE the row instead of leaving a standing licence. It was excused because: ${exception.why}`,
        ).toBe(true)
      }
    }
  })

  it('every home this table names is a real file that really ships the pattern', () => {
    // A row pointing at a moved or renamed file would pass forever while guarding
    // nothing — the table would still be green and the studio unprotected.
    const files = everyFile()
    for (const pattern of PATTERNS) {
      const homes = files.filter((f) => isHome(pattern, f.relativePath))
      expect(homes.length, `${pattern.pattern}: no file matches its declared home`).toBeGreaterThan(0)
      const carries = homes.some((f) => f.uses.some((use) => matches(pattern, use)))
      expect(carries, `${pattern.pattern}: its home no longer carries the pattern`).toBe(true)
    }
  })
})
