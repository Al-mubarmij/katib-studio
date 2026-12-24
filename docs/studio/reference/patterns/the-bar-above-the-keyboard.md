# The bar above the keyboard

_Pass B of the mobile grounding. Provenance: Opus 5.5 · subagent · 2026-09-25 (finished 2026-09-26). Draft for the main session. The evidence and every count are in `../mobile-page-journey-2026-09-25.md` Parts 0, 1 and 10._

- **Pattern:** while writing on a phone, the writer's formatting and the app's own acts sit in one row directly on top of the on-screen keyboard, where the thumbs already are.
- **Sources:**
  - Pages for iPhone, "Quickly format text and objects", https://support.apple.com/guide/pages-iphone/quickly-format-text-and-objects-tan83a228834/ios, and "Change the look of text", https://support.apple.com/guide/pages-iphone/change-the-look-of-text-tana29e86157/ios
  - iPhone User Guide (iOS 27), "Create and format notes", https://support.apple.com/guide/iphone/create-and-format-notes-iph1ac0b3a2/27/ios/27
  - Notion Help, "Writing & editing basics", https://www.notion.com/help/writing-and-editing-basics
  - Obsidian Help, "Mobile app", https://raw.githubusercontent.com/obsidianmd/obsidian-help/master/en/Getting%20started/Mobile%20app.md
  - Scrivener knowledge base, "Changing Formatting and Setting Default Formatting on iOS", https://scrivener.tenderapp.com/help/kb/ios/changing-formatting-and-setting-default-formatting-on-ios
  - iA Writer, "Customize your Keyboard Bar on iOS", https://medium.com/ia-writer-tips-and-tricks/customize-your-keyboard-bar-on-ios-97ab6245dc74
  - Drafts User Guide, "Action Bar", https://docs.getdrafts.com/docs/editor/action-bar.html
  - Apple HIG, "Virtual keyboards" and "Undo and redo", https://developer.apple.com/design/human-interface-guidelines/virtual-keyboards, https://developer.apple.com/design/human-interface-guidelines/undo-and-redo
  - Material 3, "Toolbars", https://m3.material.io/components/toolbars/guidelines
  - Where they differ: Pages' bar holds formatting and inserts; Notion's holds its inserts and acts as well. This record follows Notion for what the bar holds, because the studio's acts have no other home while typing (a web page cannot add them to the system's edit menu, `research/mobile-text-editing-and-rtl.md` Q1). It follows Pages for when the bar shows.
- **Date:** 2026-09-25

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | other control | — | The row itself: "directly above the iPhone keyboard" (Pages); "the editing toolbar located above your keyboard" (Notion); "a row of icons at the bottom of the app" while editing (Obsidian); "the row above your keyboard" (Scrivener, iPhone); the "keyboard bar" (iA Writer); "above the on-screen keyboard (iOS)" (Drafts). HIG: "make sure they're relevant to the current task". |
| 2 | button | Format | Opens the text's styles: "Tap [the Format button], then choose a style such as Heading, bold or italic font, highlight, and more." (Notes). Pages: "tap [the Format button] in the toolbar". Scrivener: the paintbrush, "in the row above your keyboard". |
| 3 | button | bold | Bold on the selection, or on what is typed next. Pages: "the buttons for bold, italic, underline, or strikethrough"; Notes: "bold or italic font"; Notes also says "swipe over the format bar options to quickly access commonly used styles". |
| 4 | button | italic | As row 3. |
| 5 | button | Add a comment | Starts a comment on the selected words (Notion's toolbar: "Add a comment"). |
| 6 | button | + | Opens a sheet of things to insert: "Tap the + to see a full menu of other content block types you can add to your page." (Notion). Notes: "tap [the Expand button], then choose Insert Divider Line". Pages' bar: "insert lists, and insert dates, page breaks, and more". |
| 7 | button | Undo | Takes back the last change. HIG: "If it's important to provide dedicated undo and redo buttons in your app, use the standard system-provided symbols and put the buttons in a toolbar." |
| 8 | button | Redo | Puts back what Undo took. As row 7. |
| 9 | other control | — | When the row holds more than fits: "you can swipe left and right on the toolbar to reveal more actions" (Obsidian). |
| 10 | toggle | Show Quick Format Bar | Turns the row on or off in the app's settings (Pages: "Tap [the More button], then tap Settings. Turn Show Quick Format Bar on or off."). Scrivener: "Keyboard Row" in iOS Settings; Obsidian: "Toggle keyboard toolbar". |
| 11 | other control | — | Rearranging the row: "Tap and hold a key on the keyboard bar until the pop-up appears and the keys begin to jiggle. Next, tap and hold a jiggling key in the pop-up to pick it up. Drag it into a new position." (iA Writer). |

## Sizes, states and gestures

- **When it shows:**
  - at compact width, while the page has focus ("When editing a note", Obsidian);
  - on the keyboard when the on-screen keyboard is up;
  - at the bottom edge when it is not, with a hardware keyboard (Pages: "displayed even if the iPhone keyboard is hidden") or with Android's keyboard hidden while focus stays.
- **When it does not show:**
  - the page is not focused (Pages: "isn't displayed if [...] The iPhone keyboard is hidden");
  - find is open, and the find row takes its place (`find-on-a-phone.md`);
  - a sheet is open;
  - a view that cannot be edited is showing;
  - the width is 600px or more, where the desk's toolbar stays above the page (Scrivener iPad: "the paintbrush icon in the toolbar above your Editor").
- **The tab bar** is hidden while the row shows (M3: "The toolbar and navigation bar [...] should not be shown at the same time"; Obsidian: "The navigation bar shows up when you're not editing").
- **Placement:**
  - The row is the last row of the app frame, which is sized to the visual viewport (`window.visualViewport`, its `resize` and `scroll` events).
  - It is not `position: fixed`.
  - On Android, the viewport key `interactive-widget=resizes-content` does the same without script (Chrome 108, Firefox 133, Samsung Internet 21).
  - Its bottom edge pads `env(safe-area-inset-bottom)` when no keyboard is up.
- **Size:**
  - Each control has a 44px target, with 8px between (AC-5.1).
  - The row is one line and never wraps. It sits inside a 16dp margin (M3: "Horizontal toolbars should have a minimum 16dp margin from the edge of the window").
  - Seven controls need 356px, so they fit from a 388px screen. Below that, or at a larger text size, the row scrolls sideways (row 9), with Redo last.
- **States:**
  - rows 3 and 4 are pressed when the selection or the stored marks carry them (`aria-pressed`);
  - row 5 is dimmed with no selection;
  - rows 7 and 8 are dimmed with nothing to undo or redo;
  - row 5 becomes "View comment" when the caret is inside commented words (`a-comment-on-a-phone.md`).
- **Gestures:** a tap on each control, and a sideways swipe on the row when it overflows. No control has a hidden hold.
- **Focus:**
  - A tap on the row never takes focus from the page. The keyboard stays up and the selection stays (device check K3).
  - Rows 2 and 6 open their sheets in the keyboard's place. Closing a sheet puts the caret back where it was.
  - With no on-screen keyboard to stand in for, the sheet takes a keyboard's height of its own, and the bar rides up on it.
- **Role:** one APG toolbar, named "Formatting", one tab stop, the arrows move within it.

## Steps

1. The writer taps into the page. The keyboard rises, the row stands on it, and the tab bar goes.
2. The writer selects a word and taps bold. The word is bold and the button shows pressed.
3. The writer taps Format. A sheet takes the keyboard's place, holding every style in the desk toolbar's order. A tap applies one, and closing the sheet brings the keyboard back with the caret where it was.
4. The writer taps +. A sheet lists the acts. A tap does one on the selection or at the caret.
5. The writer taps outside the page, or iOS takes the keyboard down. The row goes and the tab bar returns.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | Formatting | the row is the desk toolbar's pattern on a phone; the desk names its toolbar "Formatting" (`FormattingToolbar.tsx`) | ADR 0046 (one pattern, one implementation); ADR 0110 §4 |
| 2 | Format | the name is the sources' own; the glyph is the build's from the studio's icon set, since no source's text gives one | this record |
| 2 | Bold · Italic · Underline · Strikethrough · Emphasis mark · Highlight · Text colour · Choose a highlight colour · Choose a text colour · Right-to-left text direction · Left-to-right text direction | the Format sheet holds the desk toolbar's controls under the desk's names, in its order (`shared/commandFacts.ts:200-212`, `FormatMarkControls.tsx:91-94`, `FormattingToolbar.tsx:153-154`) | ADR 0039 (one word, one thing); ADR 0175 (the direction pair) |
| 3, 4 | Bold · Italic | as the row above | ADR 0039 |
| 5 | Add comment | the desk's one word for starting a comment (`comments-in-a-document.md` row 1) | ADR 0039 |
| 5 | View comment | when the caret is inside commented words, the button opens that thread; Docs on iPhone: "tap the cell or text" then "View comment" | `a-comment-on-a-phone.md`; open point for the vocabulary check |
| 6 | Insert | the + opens the acts the desk keeps in its Insert menu (`commands.ts`, `menu: ['Insert']`); Pages names its button "Insert" | ADR 0013 (one home per act) |
| 6 | Link source passage · Add on-screen text · Add quote card · Add to shot list · Keep as-is (do not translate) · Add pronunciation guide · Add breath mark · Add Held Beat to "[title]" · Split "[title]" here · Insert a section here | the studio's acts on the words or at the caret, under their command labels (`commands.ts`); each is greyed with its own reason when it cannot run | ADR 0013; `the-text-context-menu.md` (the acts' homes) |
| 7, 8 | Undo · Redo | the desk's command labels; HIG's "Undo " and "Redo " title prefixes name the undone act, which the studio's commands do not | `commands.ts:1270`, `:1281` |
| 1 | the row also shows in landscape | Pages hides its bar in landscape; the studio's acts have no other home while typing | open point for the main session (`../mobile-page-journey-2026-09-25.md` Part 12, 10b) |
| 10 | not shown | the row is the only home of the studio's acts while typing, so turning it off would strand them | ADR 0008 (no silent drops) |
| 11 | not shown | one fixed set, as the desk's toolbar is fixed | ADR 0046 |
