# Toolbars and formatting controls

_Checked 2026-08-20 (refutation-seeking pass, F5). Reuse this before searching the web; add to it — with a new date — when something here is re-verified or extended._

## Is there one common, industry-wide order for a formatting toolbar (Bold, Italic, Underline, colours, link, comment, and so on)?
**Verdict: REFUTED.**
There is no shared order. Word's Home tab Font group runs Bold, Italic, Underline, Strikethrough, Subscript, Superscript, Text Effects, then Text Highlight Color, then Font Color, with no internal divider between the letter controls and the colours, and Link/Comment live on other tabs entirely (Insert/Review), not the Home tab ([bettersolutions.com](https://bettersolutions.com/word/ribbon/home-tab.htm)). Google Docs runs Text color then Highlight color, then Insert link, Add comment — the opposite colour order from Word ([Google Docs help](https://support.google.com/docs/answer/13267978), [Workspace Updates blog](https://workspaceupdates.googleblog.com/2018/03/menu-and-toolbar-updates-in-google-docs.html)). Apple Pages has no formatting toolbar at all; Bold/Italic/Underline live in the Format sidebar ([Apple support](https://support.apple.com/guide/pages/bold-italic-underline-and-strikethrough-tanf69e05015/mac)). Notion, Craft, and Medium have no persistent formatting toolbar — formatting is selection-triggered only ([Craft support](https://support.craft.do/en/write-and-edit/formatting)). The only citable rule for how to order or divide toolbar groups at all is Microsoft's Win32 UX guide: group controls by relation, put the most-frequent group first, and use dividers only between weakly-coupled groups ([Microsoft Win32 UX guide](https://learn.microsoft.com/en-us/windows/win32/uxguide/cmd-toolbars)). Strikethrough, notably, appears in Word, Docs, Notion, Craft, and Pages — it is more universal than either colour control.
**For this studio:** what we'd change: treat "toolbar order" as Google Docs' order, not an industry common core, and attribute it as such rather than as a general convention. Since strikethrough is more universal than either colour control, its omission from the studio's toolbar must be a stated decision, not a silent gap. Recorded for F5's ADR.

## Are split buttons (a default action plus a dropdown arrow for more options) the standard for toolbar colour pickers?
**Verdict: MIXED — confirmed for Word, refuted for Google Docs.**
Word uses a true split button: Microsoft's own instructions say to "select the arrow next to Text Highlight Color," and the button face shows and re-applies the last-used colour ([Microsoft support](https://support.microsoft.com/en-us/office/apply-or-remove-highlighting-1747d808-6db7-4d49-86ac-1f0c3cc87e2e)); the Win32 UX guide describes exactly this pattern with a colour picker as its worked example, noting split buttons suit cases where the next command is likely to repeat the last one ([Microsoft Win32 UX guide](https://learn.microsoft.com/en-us/windows/win32/uxguide/cmd-toolbars)). Google Docs, by contrast, uses two plain dropdown buttons with no arrow half and no last-used-colour reapplication ([Google Docs help](https://support.google.com/docs/answer/13267978)). On accessible construction: the W3C APG pattern index has no dedicated split-button pattern at all ([W3C APG patterns index](https://www.w3.org/WAI/ARIA/apg/patterns/)); the defensible construction is two real buttons, each with its own accessible name, with `aria-haspopup="menu"` and `aria-expanded` on the menu half only — this matches Fluent UI's `SplitButton`, which exposes two interactive surfaces and its own `splitButtonAriaLabel` for the chevron ([Fluent UI React Button on npm](https://www.npmjs.com/package/@fluentui/react-button)). Inside a toolbar, both halves are arrow-key stops under the roving-tabindex pattern, not two separate Tab stops.
**For this studio:** what we'd change: cite Word plus the Win32 UX guide as the authority for a split-button colour control, not Google Docs — Docs does not use this pattern at all. If the studio adopts a split button, build it as two real buttons (name each, `aria-haspopup`/`aria-expanded` on the chevron only) and keep both as arrow-key stops in the toolbar's roving tabindex. Recorded for F5's ADR.

## Is a floating (selection-triggered) toolbar always a strict subset, in the same order, of the fixed toolbar?
**Verdict: REFUTED.**
Word's Mini Toolbar contains Font, Font Size, Increase, Decrease, Format Painter, Styles, Bold, Italic, Underline, Text Highlight Color, Font Color, Bullets, Numbering ([bettersolutions.com](https://bettersolutions.com/word/ribbon/mini-toolbar.htm)) — this is a subset of the whole Home tab, not of a dedicated formatting toolbar, and it reorders content (Styles appears ahead of Bold) and cuts from the middle of the set; it is not customizable ([Microsoft support](https://support.microsoft.com/en-us/office/use-the-mini-toolbar-to-format-text-47012f83-b553-40a9-b7de-f038876f4db3)). Google Docs' selection popup is not a formatting subset at all — it carries comment, emoji reaction, suggest-edits, and Refine. Medium's selection bar carries headings and blockquote alongside inline marks. Notion, Craft, and Medium have no fixed toolbar to be a subset of in the first place. The two rules that are actually published are Nielsen Norman Group's: contextual commands must also exist somewhere in the main UI, and they should be ordered by frequency of use ([NN/g on contextual menus](https://www.nngroup.com/articles/contextual-menus/)).
**For this studio:** what we'd change: "strict subset, same order" is not a rule anyone publishes — drop it as a design justification. The two rules that do hold are: nothing may exist only in the floating bar (NN/g), and floating-bar order should follow frequency of use, not mirror the fixed toolbar's order. Recorded for F5's ADR.

## Does right-click on selected text duplicate the formatting toolbar?
**Verdict: MIXED; both major platform guidelines argue against duplicating the toolbar there.**
Word stacks the Mini Toolbar above the context menu on right-click and this cannot be turned off for right-click specifically; the context menu itself carries clipboard actions, Paste Options, Font…, Paragraph…, Link, and New Comment — formatting *dialogs*, not inline toggles. Google Docs' right-click menu carries no character formatting at all (Cut/Copy/Paste, link, comment, Explore, Define). Apple Pages includes link but not Bold/Italic/Underline in its context menu ([Apple support](https://support.apple.com/guide/pages/tand51db403/mac)). Microsoft's own standard context-menu rule states: "don't make commands only available through context menus" ([Microsoft Win32 UX guide](https://learn.microsoft.com/en-us/windows/win32/uxguide/cmd-menus)). Apple's Human Interface Guidelines say the same in different words: never put a command only in a context menu, prioritize relevance, keep to about three groups, and don't show keyboard shortcuts in context menus ([Apple HIG, context menus](https://developer.apple.com/design/human-interface-guidelines/context-menus)). Nielsen Norman Group adds that redundancy (repeating commands available elsewhere) is correct, order by frequency, and keep the menu under roughly 10-12 items.
**For this studio:** what we'd change: right-click formatting duplication is not a settled universal — Word does it (via the Mini Toolbar stacking above the menu), Docs and Pages mostly don't put inline marks there at all, and both HIGs warn against context-menu-only commands. Any right-click formatting the studio offers must also exist in the main toolbar, ordered by frequency, and kept short. Recorded for F5's ADR.

---

_Checked 2026-08-20 (second pass, F5 final item — the owner's report that "you need to highlight text before being able to press B, while in standard practice you can make it B before you write")._

## Can a formatting control be pressed at a COLLAPSED CARET, so the next text typed carries the format?
**Verdict: CONFIRMED, and it is the universal convention — a toolbar that requires a selection is the deviation.**
**Six systems have a NAME for this state, which is the strongest evidence that it is the convention: one behaviour, five different names.** ProseMirror calls it **stored marks** — `EditorState.storedMarks`, "a set of marks to apply to the next input", and its Guide names the exact case, a writer who has enabled a mark but has not "started typing with that mark yet" ([ProseMirror reference](https://prosemirror.net/docs/ref/), [Guide](https://prosemirror.net/docs/guide/)). Apple calls it **typing attributes** — "the attributes to apply to new text that the user enters" ([UITextView.typingAttributes](https://developer.apple.com/documentation/uikit/uitextview/typingattributes), [NSTextView.typingAttributes](https://developer.apple.com/documentation/appkit/nstextview/typingattributes)). The W3C editing spec calls it a **state override**, and says its purpose in user terms: a user runs bold "with a collapsed selection", then types "without moving the cursor", and expects the style ([W3C execCommand spec](https://w3c.github.io/editing/docs/execCommand/)). Win32 RichEdit applies formatting "to the insertion point" when the selection is empty ([EM_SETCHARFORMAT](https://learn.microsoft.com/en-us/windows/win32/controls/em-setcharformat)). Draft.js calls it an **inline style override** — and names *style buttons* as a trigger ([Draft.js EditorState](https://draftjs.org/docs/api-reference-editor-state)); Slate puts collapsed-selection marks on `editor.marks`, "applied when text is inserted next" ([Slate Editor API](https://docs.slatejs.org/api/nodes/editor)).
**A clear negative result, recorded so nobody re-searches for it:** Microsoft's, Google's and Apple's END-USER help pages do NOT document this. All three describe select-then-format only ([Word](https://support.microsoft.com/en-us/office/make-the-text-bold-7d24f3e1-74c1-47f2-88b0-2601779f7cb2), [Google Docs](https://support.google.com/docs/answer/1663349), [Pages](https://support.apple.com/guide/pages/bold-italic-underline-and-strikethrough-tanf69e05015/mac)). The behaviour is universal in those products but is documented only at the toolkit and specification layer. **The one end-user help page that does state it is LibreOffice's**: "press Ctrl+B, type the text that you want to format in bold", and its Bold reference gives the rule — with nothing selected and the cursor not inside a word, "the font style is applied to the text that you type" ([Applying Text Formatting While You Type](https://help.libreoffice.org/latest/en-US/text/swriter/guide/shortcut_writing.html), [Bold](https://help.libreoffice.org/latest/en-US/text/shared/01/05110100.html)).
**Apple also answers the neighbouring question** — why typing at the END of a bold run continues bold: the text system sets typing attributes automatically from "the attributes of the first character immediately preceding the insertion point" ([Setting Text Attributes, Apple Developer Archive](https://developer.apple.com/library/archive/documentation/Cocoa/Conceptual/TextUILayer/Tasks/SetTextAttributes.html)).
**For this studio:** the studio's toolbar and its ⌘B/⌘I/⌘U commands both required a non-empty selection, which is the deviation, not the convention. Fixed at the root by adopting ProseMirror's own `storedMarks` rather than inventing a parallel pending-state store — see the next three entries.

## Does the pending state clear when the caret moves, and where does the button's pressed state come from?
**Verdict: CLEARING is CONFIRMED by five independent sources. The pressed-state rule is NOT in the APG and is this studio's own extension — recorded as such.**
Clearing on caret move is unanimous. Apple: typing attributes "are reset automatically whenever the selection changes" (AppKit), and are "cleared automatically" when the selection changes (UIKit). Microsoft: the insertion-point format is "in effect only until the insertion point changes" ([EM_SETCHARFORMAT](https://learn.microsoft.com/en-us/windows/win32/controls/em-setcharformat)). W3C: when a range's boundary point changes, "the state override and value override must be unset for every command" ([execCommand spec](https://w3c.github.io/editing/docs/execCommand/)). ProseMirror's Guide says the set is "automatically cleared after a document or selection change", and its source is stricter — the `storedMarks` field keeps a transaction's marks only when the new selection is a text cursor. **So this needs no code: it falls out of the mechanism.**
On the pressed state: **the APG's Toolbar pattern says nothing about `aria-pressed` at all**, and its Button pattern defines the on/off meaning without saying where the value is computed from ([Toolbar](https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/), [Button](https://www.w3.org/WAI/ARIA/apg/patterns/button/)) — the APG's own toolbar example is a Bold/Italic/Underline bar where `aria-pressed="true"` means the styling "has been applied", and it stops there. The nearest published rule is Microsoft's Win32 taxonomy of command / mode / **property** buttons, where "a property button's state reflects the state of the currently selected objects", illustrated with Word's formatting icons — but the same passage ends "If nothing is selected, do nothing", which is 2009 guidance about object selection and plainly does not contemplate a caret ([Win32 UX guide, Toolbars](https://learn.microsoft.com/en-us/windows/win32/uxguide/cmd-toolbars)).
**For this studio:** cite Win32 for "a formatting button mirrors document state", never for the caret case. The defensible rule for the caret is ProseMirror's own `toggleMark`, whose on/off test is literally `storedMarks || $cursor.marks()` ([prosemirror-commands source](https://raw.githubusercontent.com/ProseMirror/prosemirror-commands/master/src/commands.ts)) — the studio reads the SAME expression for `aria-pressed`, so the indicator and the action cannot disagree. Any claim that the APG requires this would be false and must not be written.

## Is ProseMirror's `storedMarks` usable when the document model does not store marks as marks?
**Verdict: CONFIRMED here, on a fact about this codebase that has to be checked before the mechanism can be chosen.**
`storedMarks` only helps if the editor renders formatting as real schema marks. ADR 0035 stores a mark as a SPAN beside the plain `Section.body` string, which reads as if the canvas could not have schema marks at all — but it does: `canvas/schema.ts` declares all five kinds as real `MarkSpec`s (`strong`, `em`, `u`, `mark`, `span`), and `sync.ts` converts spans↔marks only at the round-trip boundary. So inside the editor ProseMirror already knows everything about the writer's formatting, and the span array is a serialization format, not the live model. That makes `storedMarks` the mechanism with ONE source of truth: the same expression the engine will use to mark the next inserted text, `state.storedMarks ?? $cursor.marks()`, is also what the toolbar reads for its pressed state, so the button cannot disagree with what typing will do. The alternative — a pending-marks map kept in the React canvas hook — was rejected because it is a second copy of something the engine already holds and would have to be re-synchronised on every caret move, undo, patch and section swap.
**For this studio:** before reaching for a pending-state store in any editor work, check whether the engine already models the thing. Here the ADR's storage decision (spans over a plain string) and the engine's live model (real marks) are deliberately different layers, and conflating them would have produced a redundant mechanism.

## What does `MarkSpec.inclusive: false` actually do, and is it right for bold/italic/underline?
**Verdict: REFUTED for these five marks — it is the link-mark setting, and it silently breaks pending formatting.**
ProseMirror's `MarkSpec.inclusive` controls "whether this mark should be active when the cursor is positioned at its end", and "Defaults to true" ([prosemirror-model source](https://raw.githubusercontent.com/ProseMirror/prosemirror-model/master/src/schema.ts)). **It is the LINK setting**, and the library says so twice over: `prosemirror-schema-basic` sets `inclusive: false` on `link` and on nothing else — `em`, `strong` and `code` take the default ([schema-basic source](https://raw.githubusercontent.com/ProseMirror/prosemirror-schema-basic/master/src/schema-basic.ts)) — and in the forum thread that introduced the option, ProseMirror's author accepted it while naming the exact cost: it "will break the 'enable and then type' method of inserting links" ([discuss.ProseMirror](https://discuss.prosemirror.net/t/controlling-inclusive-left-right-of-marktypes/267)). That is the library author stating that `inclusive: false` and pending-formatting-at-the-caret are in direct tension for the same mark — which is exactly the bug the owner reported.
**The mechanism, verified against the pinned sources rather than inferred, because it is not stated in one place in the docs.** ProseMirror uses TWO mechanisms and each does half the job: `storedMarks` STARTS a run, `inclusive` CONTINUES one. `Transaction.addStep` sets `storedMarks` back to null (prosemirror-state 1.4.4), so stored marks survive exactly one insertion; character two takes its marks from `ResolvedPos.marks()`, which "factors in the surrounding marks' inclusive property" and with `inclusive: false` drops any mark not also carried by the node AFTER the caret (prosemirror-model 1.25.11). With `inclusive: false`, therefore, "press B and type" yields exactly ONE bold character. The claim previously in this studio's own `schema.ts` — that typing at the end of a bold run continues plain "exactly as it does in Docs and Word" — is false for both, and Apple documents the opposite rule outright (see the first entry).
**For this studio:** `inclusive` is left at its default for all five kinds and the incorrect justification is deleted from `schema.ts`. Toggling a mark OFF at the caret still splits a run correctly, because `removeStoredMark` writes an EMPTY stored set and the plain character it produces then carries the caret forward. If a LINK mark is ever added (ADR 0035 excludes it today), `inclusive: false` is correct for that one and for nothing else here.
**Found along the way — three different published answers to the same caret-boundary problem**, worth knowing before anyone designs around it again: ProseMirror's `inclusive` is STATIC per mark; Win32 RichEdit exposes a **`Gravity`** property on the insertion point; CKEditor 5 solves it DYNAMICALLY with `TwoStepCaretMovement`, an extra arrow-key press at an attribute boundary, so its writer can still reach the "inside" state that `inclusive: false` removes permanently ([Murray Sargent, Text Insertion Point](https://learn.microsoft.com/en-us/archive/blogs/murrays/text-insertion-point), [CKEditor 5 TwoStepCaretMovement](https://ckeditor.com/docs/ckeditor5/latest/api/module_typing_twostepcaretmovement-TwoStepCaretMovement.html)). Sargent's post is the clearest statement of the problem anywhere: with the caret between "**bold**" and plain text, "Will the next character you type be bold or not?"

---

_Checked 2026-08-20 (third pass — an owner audit of F5's toolbar and colour picker, asking for the common toolbar BUTTON SET across established editors, and the common colour-picker VISUAL FORM, since ADR 0048 cited authorities for the split button but not for what is inside the dropdown or for the toolbar's overall button set)._

## What does an established rich-text-editor LIBRARY's own default/reference toolbar contain, beyond the three word processors already checked?

**Verdict: CONFIRMED — there is a real common core across the JS libraries, and it is bigger than this studio's five marks; but colour/highlight sit OUTSIDE that core, not inside it.**

This studio's engine is ProseMirror, and ProseMirror's own reference toolbar — `prosemirror-example-setup`'s `menu.ts` — is Bold, Italic, Code, Link (inline) · Insert image, Insert horizontal rule · a Type menu (Paragraph, Code block, Heading 1–6) · Undo, Redo · Wrap in bullet list, Wrap in ordered list, Wrap in blockquote, Join up, Lift, Select parent node ([prosemirror-example-setup/src/menu.ts](https://github.com/ProseMirror/prosemirror-example-setup/blob/master/src/menu.ts)). Note what is NOT there: no Underline, no Strikethrough, no colour, no highlight — `prosemirror-schema-basic`'s own mark set is only `strong`, `em`, `code`, `link` ([prosemirror-schema-basic/src/schema-basic.ts](https://github.com/ProseMirror/prosemirror-schema-basic/blob/master/src/schema-basic.ts)). TipTap, the most-used toolbar layer built on this same engine, ships more in its default install: `StarterKit` carries Bold, Italic, Strike, Underline, Code as marks plus Blockquote, BulletList, OrderedList, CodeBlock, Heading, HorizontalRule as nodes and Undo/Redo — **but Color, Highlight, TextAlign and TextStyle are separate opt-in extensions, not part of StarterKit** ([Tiptap StarterKit docs](https://tiptap.dev/docs/editor/extensions/functionality/starterkit)). TipTap's own shipped reference UI, the Simple Editor template, bears this out: Heading dropdown, a generic Mark button, Blockquote, Code block, a Colour/highlight **popover** (not a bare swatch button), Link popover, List dropdown, Text align, Undo/redo ([Tiptap Simple Editor template](https://tiptap.dev/docs/ui-components/templates/simple-editor)).

The other libraries agree on the same shape. Quill's Snow theme's own full documented example toolbar is `[bold, italic, underline, strike], [blockquote, code-block], [link, image, video, formula], [header 1, 2], [list ordered/bullet/check], [script sub/super], [indent], [direction rtl], [size], [header 1-6], [color, background], [font], [align], [clean]` — note strike sits in the FIRST group beside bold/italic/underline, while colour/background is its own, later group ([Quill Toolbar module docs](https://quilljs.com/docs/modules/toolbar)). TinyMCE's own basic-example default toolbar string is `undo redo | blocks | bold italic backcolor | alignleft aligncenter alignright alignjustify | bullist numlist outdent indent | removeformat | help` ([TinyMCE basic example](https://www.tiny.cloud/docs/tinymce/latest/basic-example/)) — background colour is the only colour control even in the "basic" preset, and foreground colour needs the extra `forecolor` button added by hand. CKEditor 5's documented classic-build configuration is consistently shown as `heading, bold, italic, link, bulletedList, numberedList, blockQuote, insertTable, undo, redo` in its own examples and issues ([CKEditor 5 Classic editor example](https://ckeditor.com/docs/ckeditor5/latest/examples/builds/classic-editor.html); [ckeditor5 toolbar configuration](https://ckeditor.com/docs/ckeditor5/latest/getting-started/setup/toolbar.html)) — **no colour control in the default classic build at all**; font/colour is a separate opt-in package whose dropdowns carry a configurable-column grid PLUS a "Document colors" row of colours already used in the file PLUS a custom colour picker at the bottom ([CKEditor 5 font feature docs](https://ckeditor.com/docs/ckeditor5/latest/features/font.html); [Document colors issue #2286](https://github.com/ckeditor/ckeditor5/issues/2286)). Facebook's Lexical playground toolbar (the reference implementation for that engine) is the fullest of all: Undo/Redo, a block-format dropdown (Paragraph, Heading 1–3, lists, quote, code block), font family, font size, Bold/Italic/Underline/Code, Link, a font-colour picker, a background-colour picker, an "additional styles" dropdown holding Strikethrough/Subscript/Superscript/uppercase-lowercase-capitalize, an Insert dropdown, and an alignment dropdown ([lexical-playground ToolbarPlugin/index.tsx](https://raw.githubusercontent.com/facebook/lexical/main/packages/lexical-playground/src/plugins/ToolbarPlugin/index.tsx)).

**The true common core, triangulated across all of it: Bold and Italic are universal; Underline and Strikethrough are near-universal (present in every library's toolbar except bare ProseMirror); a block-type/heading control, lists and Link are near-universal; Undo/Redo is common in the JS libraries' own toolbars specifically (it is not a Word Font-group or Scrivener Format-Bar item — see below). Colour and highlight are the LEAST universal item surveyed** — present by default only in Quill's full example and Lexical's playground, opt-in everywhere else (TipTap, TinyMCE's foreground colour, CKEditor entirely), and always as a **grid with extra sections** (CKEditor's Document Colors row plus a custom-colour picker at the foot; TinyMCE's configurable rows × columns grid; TipTap's popover with a "recent colors" section) — never as a bare vertical list of names.

## Is there a genre-specific answer — what does a screenwriting-specific tool's toolbar look like, as opposed to a general word processor's?

**Verdict: CONFIRMED, and it is the single most relevant comparator this corpus has found for this studio, because it is the one surveyed tool in the same genre.**

Final Draft is the industry-standard screenwriting tool, and its Floating Toolbar — the selection-triggered bar, the same role this studio's `SelectionCommentBar` and persistent toolbar both play — carries **Bold, Italic, Underline, Strikethrough, and an Element selector that reassigns the whole paragraph's screenplay element** (Scene Heading, Action, Character, Dialogue, Parenthetical, Transition, …) ([Final Draft: Using the Floating Toolbar](https://kb.finaldraft.com/hc/en-us/articles/45025750339860-Using-the-Floating-Toolbar); [Final Draft: bold/italicize/underscore/strikethrough](https://kb.finaldraft.com/hc/en-us/articles/15574032812180-In-Final-Draft-Go-how-do-I-bold-italicize-underscore-strike-through-or-toggle-case-a-word-or-section-iPhone)). **There is no colour, no highlight, no list, no blockquote and no alignment button anywhere in it.** The Element selector is the screenwriting genre's own version of a "paragraph style" control — it is exactly this studio's Section `role` (HOOK, COLD OPEN, …), already live via the heading marker button and the Inspector's Role select (`canvas/schema.ts` lines 88–130), not a toolbar dropdown.

Scrivener — the tool ADR 0048 already cites for the Format Bar's ON-SCREEN POSITION, not its content — is the general-novel-writing counter-case, and its Format Bar is much closer to a small word processor: a font menu, a weight/variant menu, a size menu, Bold/Italic/Underline toggles, four mutually-exclusive alignment buttons, a line-spacing menu, and BOTH colour and highlight ([Literature & Latte: How to Use the Format Bar](https://www.literatureandlatte.com/blog/how-to-use-the-format-bar-header-bar-and-ruler-in-scriveners-editor); [ScrivenerVirgin: The formatting bar](https://www.scrivenervirgin.com/2016/11/formatting-formatting-bar/)). Citing Scrivener only for the SHELF POSITION of the bar (as ADR 0048 does) and Word/Docs for its colour behaviour, while the genre's own tool ships a smaller and different set, is a gap this pass closes: **the position precedent and the content precedent were never the same tool, and the content precedent that actually matches this studio's genre was never checked until now.**

## What does the common colour-picker dropdown actually look like, beyond "split button or not"?

**Verdict: REFUTED for this studio's shipped construction — no surveyed source renders a colour picker as a single-column vertical list of full-width, colourless-until-hovered text rows.**

Word's dropdown is Theme Colors above Standard Colors, in a grid, with a "More Colors…" row below it ([Microsoft support, background colour](https://support.microsoft.com/en-us/word/add-change-or-delete-the-background-color-in-word); the DropDownColorPicker Win32 control that backs this exposes `ThemeColorGridRows`, `StandardColorGridRows`, `RecentColorGridRows` and a `Columns` count as first-class properties, i.e. a GRID is the control's own data shape, not a styling choice — [MS DropDownColorPicker element](https://learn.microsoft.com/en-us/windows/win32/windowsribbon/windowsribbon-element-dropdowncolorpicker)). CKEditor 5's is a configurable-column grid of swatches, each with a text label, plus a "Document colors" row of colours already used in the file, plus a colour-picker for anything else ([CKEditor 5 font docs](https://ckeditor.com/docs/ckeditor5/latest/features/font.html)). TinyMCE's is a configurable rows × columns grid via `color_map`, defaulting to 22 colours, plus a custom-colour picker unless disabled ([TinyMCE content-appearance docs](https://www.tiny.cloud/docs/tinymce/latest/content-appearance/)). Quill's is a `<select>` populated with 35 default colour options when the array is left empty ([Quill customization docs](https://quilljs.com/docs/customization)). TipTap's own Color Text Popover ships a "recent colors" row on top of its swatch set ([Tiptap Color Text Popover docs](https://tiptap.dev/docs/ui-components/components/color-text-popover)). None of these is a plain vertical menu of named rows.

**For this studio, checked against the code (`apps/studio/src/pages/editor/canvas/FormatMarkControls.tsx` and `canvas.css` lines 494–539):** `.pc-swatches` is `display: flex; flex-direction: column`, and each `.pc-swatch` is a full-width `role="menuitemradio"` row bearing only the colour's NAME as text (`FormatMarkControls.tsx` lines 231–256; the CSS comment at `canvas.css` line 494 states this was deliberate — "not a bare colour chip"). That base instinct (ADR 0004: a value must be plainly labelled, never a colour standing alone) is defensible on its own terms, but the surveyed sources show every established picker satisfies the SAME accessibility goal a different way — the swatch is *labelled AND shown as a chip*, not text-only in place of a chip — via a grid of small coloured squares each with its own name in a tooltip/`aria-label`, exactly the construction this studio already uses correctly for its OTHER swatch-driven UI (the marks ladder's own coloured tokens). **The vertical, text-only, single-column list is this studio's own invention; no surveyed editor, general or genre-specific, renders it that way.** A secondary, smaller gap found while reading the code: neither `HighlightIcon` nor `ColourIcon` (`shared/icons.tsx` lines 269–290) receives the active/last-used swatch as a colour — the split button's wide half never previews which colour a plain press will apply, where Word's own icon repaints its colour bar to the last-used colour and TinyMCE explicitly documents that "the foreground color for the toolbar button will then render the new color set" ([TinyMCE user-formatting-options docs](https://www.tiny.cloud/docs/tinymce/latest/user-formatting-options/)).

## For this studio — weighing the standard against the document model, not against either party's wording

This studio's document model is not a free-flowing page: `canvas/schema.ts` already gives every manuscript a Section/heading/paragraph structure with a controlled `role` per section (lines 70–131), and ADR 0035 §"Not included, deliberately" already excludes headings-inside-a-body, lists, blockquote, alignment, fonts and sizes from the mark model **by design**, because those are block-level facts this studio already carries a different way (the Section's own `role`), not because nobody thought of them. That is not a gap this toolbar audit found — it is the same conclusion Final Draft's own toolbar reaches, independently, for the same genre of document: a screenplay editor's floating bar is B/I/U/Strikethrough plus an Element selector, and nothing that a general word processor's ribbon carries beyond that. **So the "standard familiar toolbar" this studio should measure itself against is not Word's or Docs' full ribbon — triangulating a script-writing tool's toolbar against a general word processor's produces the wrong toolbar, because it imports controls (headings, lists, blockquote, alignment, font family/size) that have nowhere to attach in this data model without the block-level ADR that ADR 0035 already named and deliberately deferred (`FR-U023`).**

What the triangulation DOES surface as a genuine, cited gap, agreed by every source checked including the genre peer: **strikethrough.** It is in Word, Docs, Notion, Craft, Pages (first pass, above), in Quill's first button group beside bold/italic/underline, in TipTap's StarterKit, in Lexical's toolbar, and — the strongest single data point — in Final Draft's own four-button floating toolbar, the one surveyed tool built for exactly this genre. `OPEN-QUESTIONS.md` §A2b already raises this and ADR 0035 already gives its reason for leaving it out (a struck-through word means "cut," which this studio already models with a recorded, undoable command, not a formatting toggle) — this pass does not overturn that reasoning, but it does upgrade the evidence behind it: the omission is not a toolbar decision, it is now confirmed to be a genuine, cited divergence from BOTH the general and the genre-specific standard, which is exactly the kind of fact `OPEN-QUESTIONS.md` exists to keep in front of the owner rather than let quietly re-settle as "fine because nobody rechecked it."

Undo/Redo, by contrast, is common in the JS libraries' own toolbars (ProseMirror's example menu, TinyMCE, CKEditor, Lexical, Google Docs) but is genuinely absent from both of this studio's closest cited comparators for CONTENT — Word's Font group carries no Undo (it lives in the Quick Access Toolbar, a different chrome region) and Scrivener's Format Bar carries none either, nor does Final Draft's floating toolbar. Katib's `FormattingToolbar.tsx`/`FormatMarkControls.tsx` also carry no Undo/Redo control. Its absence is therefore NOT a deviation from the genre or from the two position/content precedents this studio already leans on — flagged here only so the fact is on record, not as a finding that anything is wrong.

**Recorded for the toolbar/colour-picker audit, 2026-08-20.**

---

_Checked 2026-08-20 (fourth pass — the owner's report that "the set of colours picked for this is very weird and not familiar and not consistent for the highlight and text colour." The first three passes covered the picker's VISUAL FORM (a grid vs. a text list) and settled it; this pass is about the colour VALUES and SETS themselves, which the earlier passes did not list. Puts ADR 0035 §2's deliberate "there is no yellow, because the studio has one palette and no yellow is in it" back under scrutiny at the owner's push.)_

## What are the FAMILIAR highlight colours, and the familiar text/font colours — the actual values and sets?

**Verdict: CONFIRMED, and the studio diverges from the familiar set in three specific, nameable ways — no yellow, muted data-viz hues instead of bright ink, and an inconsistent highlight-vs-text pairing.**

### Text HIGHLIGHT — the familiar set is a small, FIXED palette of BRIGHT, near-pure inks, and it starts with yellow.

Microsoft Word's highlighter is a fixed 15-swatch set, defined in Word's own object model (`WdColorIndex`): **Yellow, Bright Green, Turquoise, Pink, Blue, Red, Dark Blue, Teal, Green, Violet, Dark Red, Dark Yellow, Gray 50%, Gray 25%, Black** (plus White and "No Color") ([WdColorIndex enumeration, Microsoft Learn](https://learn.microsoft.com/en-us/office/vba/api/word.wdcolorindex)). **Yellow is the default and the first swatch** ([word.tips.net](https://word.tips.net/T000105_Expanding_Colors_Available_for_Highlighting.html)). These map to the classic 16-colour VGA/Office palette — pure, maximally-saturated inks: Yellow `#FFFF00`, Bright Green `#00FF00`, Turquoise `#00FFFF`, Pink (magenta) `#FF00FF`, Blue `#0000FF`, Red `#FF0000`, Dark Blue `#000080`, Teal `#008080`, Green `#008000`, Violet `#800080`, Dark Red `#800000`, Dark Yellow `#808000`, Grays and Black. (Hex values are the well-established WdColor mapping; the NAMES are confirmed from the Microsoft enum above.) The point that matters: a highlighter palette is **bright, high-chroma, "marker-pen" colour** — it is meant to look like a physical highlighter drawn over the words, and yellow is its archetype.

Apple Pages' review **Highlight** (⇧⌘H) is a fixed markup colour for tracked-change style highlighting, and its exported highlight colours align with Word's set for `.docx` compatibility; separately, Pages' **Text Background** effect opens the full macOS colour controls (theme swatches + a colour wheel), not a small named set ([Apple Support — add a highlight effect](https://support.apple.com/guide/pages/taned4110e43/mac); [Apple Community threads on default highlight colour](https://discussions.apple.com/thread/255124627)). So Pages is not a good "small fixed set" comparator — it is "system colour picker" for background colour and "one review colour" for markup highlight.

### Text/FONT colour — the familiar set is theme colours PLUS a fixed "Standard Colors" row of ten.

Word (and all of Office) shows, under the font-colour dropdown, the document's **Theme Colors** grid on top and a fixed **Standard Colors** row of ten below it, then "More Colors…". The ten Standard Colors are identical across Office and well-documented: **Dark Red `#C00000`, Red `#FF0000`, Orange `#FFC000`, Yellow `#FFFF00`, Light Green `#92D050`, Green `#00B050`, Light Blue `#00B0F0`, Blue `#0070C0`, Dark Blue `#002060`, Purple `#7030A0`** ([brandpalettes.com — Word colour codes](https://brandpalettes.com/word-color-codes/); corroborated widely). This is a full-spectrum rainbow ordered red→purple, including yellow and orange, at readable (not neon) saturations suitable for text ink.

### Are highlight and text-colour the SAME set or DIFFERENT — and why?

Two clean industry patterns, and the studio matches neither:

- **Google Docs = ONE identical grid for BOTH.** Text colour and Highlight colour open the same 10×8 preset grid (a saturated top hue row — red-berry, red, orange, yellow, green, cyan, cornflower-blue, blue, purple, magenta — over grayscale, with tint/shade rows beneath), plus Custom (hex/RGB) and an eyedropper. The Help page confirms both features "share the same color selection approach" ([Google Docs Help — Change the color of text…](https://support.google.com/docs/answer/13267978); [9to5Google — eyedropper](https://9to5google.com/2023/02/03/google-docs-color-eyedropper/)). Consistency here is total: same swatches, same order, for both marks.
- **Word = DIFFERENT sets, each internally coherent by design.** Highlight is the bright fixed 15-ink set (looks like a marker); font colour is theme + the 10-colour standard row (looks like ink). They differ on purpose because a highlighter's job (a bright wash behind the words) and a text colour's job (readable coloured letters) are different jobs — but each set is a complete, familiar, rainbow-anchored palette on its own.

**So the familiar answer is: either the same palette for both (Docs), or two palettes that are each individually familiar and complete (Word). "Familiar" for a highlighter specifically = bright inks led by yellow; "familiar" for text = a red→purple spectrum that includes yellow/orange.**

## Against what the studio actually ships (Part-B audit, file:line)

The studio draws BOTH marks from its single 6-token categorical **chart** palette (`packages/ui/src/tokens/warraq.css:93–98`, light): `--w-chart-1 #0E5F63` (deep teal), `--w-chart-2 #2E5AA8` (blue), `--w-chart-3 #2E6B3F` (forest green), `--w-chart-4 #8A5E00` (amber/ochre), `--w-chart-5 #A6342A` (brick red), `--w-chart-6 #6B5CA8` (muted violet). The swatch sets are core data (`packages/core/src/textMarks.ts:74–90`): **Highlight = Green · Blue · Teal · Purple** (4); **Text colour = Red · Teal · Blue · Green · Purple** (5). Highlight renders as a **26–30 % translucent wash** of the chart token (`apps/studio/src/pages/editor/canvas/marks.css:235–246`); text colour as the **full-strength** token (`marks.css:247–261`). Values trace to commit `f46755f8` (N7, following ADR 0035 §2) — an original phase decision, NOT a later owner hand-edit, so the owner is challenging the ADR premise itself, which is explicitly in scope.

Measured against the familiar sets, the divergence has three distinct parts:

1. **No yellow — the single most familiar highlighter colour, and every reference tool's default/first swatch — is absent.** This is the owner's chief complaint and it is a real, large divergence. ADR 0035 §2 excluded it on purpose because the studio has "one palette and no yellow is in it," and excluded amber too (it is the comment tint, ADR 0028 rung 1). Those are honest reasons, but they are consequences of the ROOT constraint below, not independent design goals.
2. **Muted data-viz hues, not bright ink.** The chart palette is a *categorical chart* palette — deliberately desaturated, print-like colours chosen so six data series stay distinguishable and calm. Drawn as a highlight they read as "chart-series tints," not "highlighter." Word's inks are `#FFFF00`/`#00FF00`/`#00FFFF`; the studio's greens/blues are `#2E6B3F`/`#2E5AA8` at ~28 % opacity. The studio's own low-opacity wash has a *defensible* rationale (it sits under find-hit washes, is theme-safe, and never reads as a status verdict) — but the hues underneath are the wrong family for a highlighter.
3. **Highlight and text-colour are INCONSISTENT with each other — exactly the owner's "not consistent" point.** Highlight = {green, blue, teal, purple}; text = {red, teal, blue, green, purple}. They neither match (Docs pattern) nor are two complete-and-distinct familiar sets (Word pattern): they are two overlapping, differently-ordered subsets of the same six chart tokens — highlight leads with Green and omits Red; text leads with Red and adds it back. There is no familiar precedent for "highlight is the text set minus red, reordered." The names ARE honest to the tokens (ADR 0004's goal — "Red" is the brick `#A6342A`, "Teal" the deep `#0E5F63`), so the problem is not mislabelling; it is that the *source palette* is a chart palette, and the two marks slice it differently.

## The root cause, and the direction a familiar + consistent set moves

**The root is ADR 0035 §2's decision to REUSE the one categorical `--w-chart-*` palette for the marks rather than give the marks their own.** Every symptom — no yellow, muted hues, the amber exclusion, the awkward 4-vs-5 split — falls out of forcing a highlighter and a text-ink control to live inside a 6-swatch data-viz palette. A highlighter palette is a legitimately *different design object* from a categorical chart palette; the reference tools treat it as one. So the familiar, consistent fix is to **introduce a small purpose-built, theme-aware, named highlight/text palette** (e.g. new `--w-highlight-*` tokens) that:

- **includes yellow** (and its natural neighbours — a bright green, a cyan/turquoise, a pink, a blue, an orange), the archetypal highlighter set led by yellow, reconsidering the §2 premise the owner is pushing back on;
- **is consistent across the two marks** — pick ONE of the two familiar patterns. For a writing studio the Google-Docs pattern is simplest and most familiar: the *same* named hue set for both, applied as a translucent background for Highlight and as full-strength ink for Text colour (same names, same order, differing only in application). Word's two-distinct-palettes pattern is also valid but is more to build and maintain;
- **keeps the two disciplines that are genuinely good and do NOT require the chart-palette reuse:** ADR 0004's "store the writer's choice as a NAME, never a raw hex" (the swatch id stays the stored value), and theme-safety (a named token is correct in `paper` and `ink` alike). Both survive a dedicated palette untouched;
- **sidesteps the amber/status collision entirely** — once highlights are drawn from their own tokens, the "amber is already the comment tint" objection (ADR 0028) no longer constrains the writer's highlight choices, because the highlight yellow/amber is a different token from the comment tint.

Honest caveat, so this is not overstated: the current choice is not incompetent — it is a coherent answer to the wrong constraint (one categorical palette, reused). The evidence says relax that constraint. This is a reconsideration of ADR 0035 §2, and would need its own ADR (or a §2 addendum) plus new tokens in `warraq.css`, the `HIGHLIGHT_SWATCHES`/`COLOR_SWATCHES` data in `textMarks.ts`, and the `.w-mark-*` rules in `marks.css` — the three places the values live today.

**Recorded for the colour-VALUES audit, 2026-08-20. Sources named inline above.**

---

_Checked 2026-08-21 (fifth pass — the on-selection floating bar, and the right-click menu on a selection, on the owner's report: "those annoying texts that appear when you highlight without even right-click — you get the whole toolbar, that's so annoying. Make the text actions in the right-click menu; in the right-click menu fold things in one family into submenus; follow standard practices.")._

## Which editors show a floating bar ON SELECTION, unprompted, and what is actually in it?

**Verdict: CONFIRMED as a real, standard-enough pattern — but MIXED in exactly the way that matters: every tool that floats a bar on selection keeps it to formatting (plus, at most, one non-formatting action), and no surveyed tool puts several different object-creation actions in one.**

- **Word's Mini Toolbar** — already in the corpus (pass 1) for its contents. This pass adds its three behavioural properties, all independently sourced: it **fades in** — "The Mini toolbar will appear in a faded fashion. If you point to the Mini toolbar, it will become solid" ([USD IT knowledge base, "Accessing Word Mini Toolbar"](https://td.usd.edu/TDClient/33/Portal/KB/Article/8256/Accessing-Word-Mini-Toolbar), corroborated by community descriptions on [Microsoft Q&A](https://learn.microsoft.com/en-us/answers/questions/4783920/annoying-text-format-box-pops-up) and [GenText's write-up](https://gentext.ai/errors/word-mini-toolbar-annoying/)); it **auto-dismisses on mouse-away** — Microsoft's own page: "If you move the mouse elsewhere, the Mini toolbar disappears so that it doesn't get in the way of your work" ([Microsoft Support, "Use the Mini toolbar to format text"](https://support.microsoft.com/en-gb/office/use-the-mini-toolbar-to-format-text-47012f83-b553-40a9-b7de-f038876f4db3)); and it is **suppressible specifically on selection** — File ▸ Options ▸ General ▸ uncheck "Show Mini Toolbar on selection" — while it **still appears stacked above the right-click menu even with the box unchecked** ([How-To Geek](https://www.howtogeek.com/142141/disable-the-mini-toolbar-and-live-preview-in-word-2013/): "The Mini Toolbar will continue to show up as part of the context menu"; corroborated by [intowindows.com](https://www.intowindows.com/disable-the-mini-toolbar-on-selection-in-microsoft-office-word/)). So Word already treats "appears unprompted on selection" and "appears on an explicit right-click" as two separately controllable behaviours, and only offers to turn off the first.
- **Google Docs — NOT a floating formatting bar.** Two distinct, narrower affordances instead of one bar, confirmed by Google's own help page and independent write-ups checked this pass: a **margin icon cluster** — Add comment / Add emoji reaction / Suggest edits — that Google's own help text places "on the right margin" ([Google Docs Help, "Use comments, action items, & emoji reactions"](https://support.google.com/docs/answer/65129?hl=en&co=GENIE.Platform%3DDesktop)), and a separate, newer **"Refine" pop-up** that appears directly over an actual text selection specifically for AI-drafted writing suggestions — a third-party walkthrough of Docs' own UI states plainly: "the Refine button may also appear" on selection, distinct from "the floating buttons" at "the side of the document" ([texttotableconverter.com, "How to Hide Gemini, Upgrade, Refine, and Floating Buttons in Google Docs"](https://texttotableconverter.com/en/blog/howtoremoverefineandsidebarbutton/)). Neither of Docs' two affordances carries Bold/Italic/etc. — formatting stays in Docs' persistent toolbar only, confirming and sharpening the corpus's pass-1 note that Docs' "selection popup" is not a formatting bar.
- **Notion — the one tool surveyed that floats a genuinely broad bar on selection**, and the strongest object-creation precedent found: bold/italic/colour plus **Turn into** (a block-type change) plus **Comment**. Notion's own help centre states plainly: "Select any text and choose `Comment` from the menu that pops up" ([Notion Help Center, "Comments, mentions & reminders"](https://www.notion.com/help/comments-mentions-and-reminders)), and the bar's fuller formatting/Turn-into contents are corroborated by [Thomas Frank's Notion Fundamentals guide](https://thomasjfrank.com/a-guide-to-editing-and-formatting-text-in-notion-notion-fundamentals/) and [bullet.so](https://bullet.so/blog/how-to-highlight-text-in-notion/). **Comment is the one object-creation action Notion puts in its unprompted bar — one, not four.**
- **Medium** floats a small bar on selection with Bold, Italic, a link (chain-icon) control and a quote/pull-quote toggle, per Medium's own writer community and independent guides (Medium's own official help page 403'd on direct fetch this pass; the description below is corroborated across three independent Medium-writer articles rather than Medium's own copy — flagged honestly as secondary sourcing): [Casey Botticello, "Medium Bold, Italicized, or Hyperlinked Text"](https://medium.com/blogging-guide/medium-bold-italicized-or-hyperlinked-text-25d33572e987); corroborated by [Kashish Chugh's Medium Editor overview](https://kashishchugh.medium.com/medium-editor-overview-shortcuts-and-tips-e06c3cd1bfbc). All four are **text-shape** controls — Medium's quote is a paragraph style applied in place, not a new created object — so this is formatting-only too, in substance if not in the strict letter of "no non-paragraph controls."
- **Final Draft — a correction to the corpus's third pass, which cited its floating toolbar's contents but never checked WHEN it appears.** It is not purely selection-triggered: per Final Draft's own knowledge base it sits visible at the bottom of the screen by default and **moves** to sit beside a selection once one is made ([Final Draft Knowledge Base, "Using the Floating Toolbar"](https://kb.finaldraft.com/hc/en-us/articles/45025750339860-Using-the-Floating-Toolbar) — direct fetch returned HTTP 403 this pass; the description is a corroborated paraphrase from the search index of that exact page, not a verbatim quote, and is flagged as such). That makes it a **relocating persistent toolbar**, closer in kind to Scrivener's pinned Format Bar than to Word/Notion/Medium's appear-from-nothing pop-up — a real behavioural difference worth keeping distinct, not folded into "floating bar" as one undifferentiated category.
- **Scrivener** — no selection-triggered bar. Its Format Bar (corpus, third pass) is pinned above the manuscript at all times.
- **Ulysses** — confirmed no formatting UI appears on selection at all. Formatting is Markdown syntax and keyboard shortcuts; the one on-selection-adjacent UI is invoked deliberately with ⌘9 (a markup-tag picker the writer opens, not something that appears unprompted) — [The Sweet Setup's Ulysses toolbar walkthrough](https://thesweetsetup.com/learnulyssesbasic/video-three/) and [Ulysses' own help centre](https://help.ulysses.app/details-and-tips?kb_language=en_US), consistent with the corpus's existing Focus-modes entry naming Ulysses' only two controls as Hide Toolbar / Highlight — neither a selection pop-up.
- **Apple Pages** — already in the corpus (pass 1): no formatting toolbar of any kind; Bold/Italic/Underline live in the Format sidebar.

**The honest count, across both passes: of eight tools checked, THREE float a bar unprompted on plain selection (Word, Notion, Medium), and every one of those three keeps it small; ONE (Final Draft) has a toolbar that relocates rather than appearing from nothing; FOUR (Docs, Scrivener, Ulysses, Pages) show nothing of the kind.** It is real and standard enough that "no editor does this" would be false — but it is a minority pattern (3 of 8 outright), not a majority convention, and the studio has to be measured against what those three actually contain, not against whether the pattern exists at all.

## The content rule: formatting, or object-creation?

**Verdict: CONFIRMED, and the sharpest finding of this pass. Object-creation is deliberately kept OUT of an unprompted selection bar almost everywhere checked, and where it does appear, it is exactly one action.**

- Word's Mini Toolbar carries **zero** object-creation actions — New Comment lives in the right-click menu and the Review ribbon tab, never the on-selection pop-up (corpus pass 1).
- Google Docs keeps Add Comment out of anything that floats directly over the selection — it is a margin affordance, and is separately reachable from `Insert ▸ Comment` and right-click (support.google.com/docs/answer/65129, this pass; corpus pass 1's right-click finding).
- Medium's bar carries no object-creation.
- **Notion is the one exception, and it ships exactly one — Comment — not several.**
- Final Draft's relocating toolbar carries formatting plus one paragraph-level control (the Element selector) — no object-creation.

Where DO object-creation actions live, in the tools that keep them off the selection bar? Consistently: the right-click menu, a margin affordance, and/or a dedicated top-level menu (Docs' `Insert`) — never stacked together in one pop-up that appears on every plain selection.

**Against this, the studio's `SelectionCommentBar` carries FOUR object-creation actions** — Add comment, On-screen text, Quote card, Shot list — each rendered as its own padded, bordered, card-styled button carrying a full **text label**, not a glyph (`apps/studio/src/pages/editor/canvas/SelectionCommentBar.tsx:199-256`; button styling at `apps/studio/src/pages/editor/canvas/canvas.css:263-278`). Even Notion — the single most generous precedent found in this entire survey — stops at one. **Honest verdict: an unprompted bar that opens with a formatting row and then four labeled object-creation buttons is heavier than anything in this survey, including its most permissive precedent.** Word's Options-suppressible, glyph-only, formatting-only Mini Toolbar is the wrong comparator for what the studio ships today; Notion's one-Comment-button bar is the closest real precedent, and the studio's bar exceeds it fourfold.

## Suppression and subtlety conventions

**Verdict: CONFIRMED for Word — three separately documented properties, none of which the studio's bar has.**

1. **Fades in, solidifies on hover** (td.usd.edu, corroborated above).
2. **Auto-dismisses the instant the pointer leaves it**, without needing a click elsewhere (support.microsoft.com, official, above).
3. **A dedicated Options checkbox that turns off the on-selection appearance specifically**, while the same content remains reachable by an explicit right-click (howtogeek.com / intowindows.com, above) — i.e. Word already separates "unprompted" from "requested," which is structurally close to what the owner is asking the studio to do.

**Against the studio's code:** `.pc-comment-bar` and `.pc-comment-bar-btn` (`canvas.css:252-316`) carry no `opacity` or `transition` rule at all — a repo-wide grep for `opacity`/`transition`/`fade` in `canvas.css` finds those properties used only for the unrelated `.pc-section` off-lane dimming (lines 224-242), never for the comment bar. The bar renders at full, solid opacity the instant `getRect()` returns a rectangle (`SelectionCommentBar.tsx:117-138`), with an opaque card background, a 1px border and a popover shadow (`canvas.css:273-276`) — visually MORE assertive than Word's own faded entrance, not less. And there is **no preference to turn it off**: `apps/studio/src/features/preferences/preferences.ts` defines a real `rightClick: 'selection' | 'browser'` choice that already lets a writer disable the studio's right-click menu and fall back to the browser's native one (`preferences.ts:108-112`, read at `EditorPage.tsx:2639`) — but grepping the same file for `selectionBar` / `commentBar` / `floatingBar` / `SelectionCommentBar` returns nothing; no such switch exists for the floating bar. **The asymmetry is exact: the surface the owner did NOT complain about (right-click) already has an opt-out; the surface they DID complain about (the unprompted bar) has none.**

## Right-click on a selection: what the reference tools put there, and how they group it

**Verdict: CONFIRMED for Word/Docs/Pages, already in the corpus (pass 1). Two more checked this pass — one MIXED, one genuinely open, neither settled by a strong source.**

- Word / Google Docs / Apple Pages — already in the corpus (pass 1): Word stacks the Mini Toolbar above Cut/Copy/Paste, Paste Options, Font…, Paragraph…, Link, New Comment; Docs' right-click carries Cut/Copy/Paste, link, comment, Explore, Define, no inline character formatting; Pages' carries link but not Bold/Italic/Underline.
- **Scrivener — MIXED, and only an inference, not a verified enumeration.** Scrivener does not implement its own spellchecker; its own knowledge base routes spelling/grammar through `Edit ▸ Spelling and Grammar` and states it relies on the macOS system checker ([Literature & Latte support, spelling-dictionary KB](https://scrivener.tenderapp.com/help/kb/macos/spelling-dictionary)), which is consistent with Scrivener using the OS-native NSTextView context menu (Cut/Copy/Paste, Spelling and Grammar, Substitutions, Font, Speech) the same way Pages and TextEdit do — but no source found this pass enumerates Scrivener's right-click rows directly, so this is architectural inference, flagged honestly rather than asserted as fact. One forum thread does confirm the menu is not freely extensible: a writer asked Literature & Latte to add Strikethrough to the right-click menu and was told no ([forum.literatureandlatte.com, "Adding Options to 'Right Click' Inside Scrivener"](https://forum.literatureandlatte.com/t/adding-options-to-right-click-inside-scrivener/44784)) — confirming the context menu does not carry the Format Bar's full mark set by default.
- **Notion — genuinely unresolved.** No official Notion page enumerating its right-click-on-selection menu was found this pass; searches returned third-party browser-extension noise (a "copy Notion comments" Chrome extension, a "Copy To Notion" tool) rather than Notion's own menu contents. Left as an open gap rather than guessed at.

No source found in this pass gives a *selection*-context-menu example dense enough to test directly against `menu-ordering-and-command-names.md`'s published ≤7-per-group / three-same-first-word rules — those are stated for menu bars. Checked against the studio's own build instead, below.

## The studio's two surfaces, checked against the code and the rules above

**The floating bar** — `apps/studio/src/pages/editor/canvas/SelectionCommentBar.tsx`. Renders through a portal at the selection's live coordinates (file header, lines 20-24; render, lines 163-171) whenever `ProseCanvas` finds a non-collapsed body selection with focus and nothing else suppressing it: `spanHasWords(selectionSpan.span)`, `writingHasFocus`, `!lensOn`, `!manuscriptHidden` (`apps/studio/src/pages/editor/canvas/ProseCanvas.tsx:715-723`) — no preference check anywhere in that gate. It carries two rows: a formatting row (`FormatMarkControls`, the same six `edit.mark.*` commands the context menu lists — bold/italic/underline/strikethrough/highlight/color, `apps/studio/src/app/contextMenus.ts:111-116`) and then four labeled buttons — Add comment (`SelectionCommentBar.tsx:199`), On-screen text (216), Quote card (230), Shot list (244) — each running the identical registry command its Edit-menu row runs, per the file's own header (ADR 0013, lines 1-24).

**The right-click menu.** `apps/studio/src/app/contextMenus.ts:108-127` (`ContextMenuKind` `'manuscript'`) already carries the same six marks first, then a separator, then the three anchored object actions (`edit.addOnScreenText`, `edit.addQuoteCard`, `edit.addShotRow`), then a separator, `edit.toggleReel`, then a separator, `edit.addComment` / `edit.linkSourcePassage` — **4 groups, 12 rows, comfortably inside the ≤7-per-group / ≤25-total limits** from `menu-ordering-and-command-names.md`. It only appears on a genuine selection, gated by `canAddComment` **and** a real preference — `preferences.rightClick === 'selection'` (`apps/studio/src/pages/editor/EditorPage.tsx:2639`); the other value, `'browser'`, restores the native browser menu everywhere (`preferences.ts:108`).

**`ContextMenu.tsx:26-28` already states a no-submenus rule, and it is a stated design choice, not a technical wall**: "a context menu should hold the few things that apply HERE… a second level of aiming for no gain." This is a real tension worth naming plainly rather than quietly resolving either way: the owner's literal ask — "fold things in one family into submenus" — reads most naturally as a request for nested flyouts in the right-click menu, and the studio's own `ContextMenu.tsx` has already argued against exactly that, on the record, for a stated reason. **Separator-fenced groups (already shipped) are the part of "fold into one family" the studio's own architecture supports without a reversal; literal nested submenus in this menu would need to overturn a named, deliberate prior decision, not just add rows.**

**Found along the way — a live, uncounted instance of the submenu-trigger rule.** `menu-ordering-and-command-names.md`'s rule 3 (three-or-more commands sharing a leading word → make that word the submenu label) has a real, previously-unchecked instance in the studio's own `Insert` menu: `commands.ts` gives the three anchored-note commands the labels **"Add on-screen text"** (line 1123), **"Add quote card"** (line 1135) and **"Add to shot list"** (line 1149) — all three literally begin with "Add," all three share `menu: ['Insert']` and `group: 'notes'` (`commands.ts:1122-1158`). This is a genuine live case for the rule the earlier File-menu pass already applied to `New`/`Add document` — flagged here as an incidental finding for whoever next touches the Insert menu, not resolved in this pass, which is scoped to the selection bar and the right-click menu.

## Honest verdict

The standard is genuinely MIXED, and neither side of the owner's framing is simply right or simply wrong:

- **Floating bars on selection are a real, standard-enough pattern.** Word, Notion and Medium all ship one unprompted; Final Draft ships a relocating relative of one. The owner's irritation ("those annoying texts… so annoying") is a real reaction to a real, named, shipped convention — "no editor does this" would be false, and should not be the studio's argument.
- **But every one of them keeps the bar small and almost entirely formatting.** The single strongest object-creation precedent found anywhere in this survey — Notion — ships exactly one action, Comment. Word's version is glyph-only, fades in, and is Options-suppressible specifically on plain selection. **Nothing in this survey supports four labeled object-creation buttons riding along on every selection with no way to turn them off** — that half of the owner's complaint is squarely supported by the standard, not just by preference.
- **Object-creation actions belonging in the right-click menu, grouped by family with separators, is exactly what the reference tools — and the studio's own existing `contextMenus.ts` — already do.** The studio does not need to invent this: `edit.addOnScreenText` / `edit.addQuoteCard` / `edit.addShotRow` are already one fenced group in the manuscript context menu, in the same place Word puts New Comment and Docs puts its comment/link rows — in the menu, not the unprompted bar.
- **Literal submenu-folding inside the right-click menu is the one part of the ask that runs directly against a decision the studio already made on the record** (`ContextMenu.tsx:26-28`'s stated no-submenus rule) — worth surfacing to whoever scopes the fix as a real trade-off to decide knowingly, not something this research settles either way. Separator-fenced groups, already shipped, are the standard-supported form of "fold into one family" available without reopening that decision.
- **The named precedent an aligned design should draw from is Word's own Mini Toolbar model — formatting-only, faded-in, dismissible, and separately suppressible from its right-click stacking — not Notion's one-Comment-button bar and certainly not the studio's own current four-button build.** If any object-creation stays in a floating bar at all, Notion's ONE-action ceiling is the outer limit any precedent in this survey supports.

**Recorded for the selection-bar / right-click audit, 2026-08-21. Sources named inline above.**

---

_Extended 2026-08-22 — the P9 build grounding for roadmap #8 (the highlight/text-colour
palette). No new web research; this is the code-mapping pass CLAUDE.md's grounding rule
asks for, applied to the fourth pass's already-settled verdict above. Full spec:
[`p9-grounding-2026-08-22.md`](../reference/p9-grounding-2026-08-22.md)._

## The TRUE file footprint is six files, not the three named in the fourth pass above

The fourth pass named `warraq.css`, `textMarks.ts` and the `.w-mark-*` rules in
`marks.css` as "the three places the values live today." Tracing the code this pass
found **three more**, all carrying literal or near-literal copies of the same
swatch→colour mapping that a palette change must move in lockstep:

- **`apps/studio/src/pages/editor/canvas/canvas.css:465-523`** — `.pc-swatch-chip`, the
  picker-grid/split-button preview colours `FormatMarkControls.tsx`'s own header comment
  says "mirrors `marks.css`'s token choice for the SAME id."
- **`packages/core/src/deliverableExports.ts:734-764`** (`PAGE_STYLE`) — the Hand off
  packet's standalone HTML page embeds a literal-hex `<style>` copy of the current
  palette (`.w-mark-highlight-green{background:#d5e2d9}` etc.), because a handed-off file
  has no access to `warraq.css`'s CSS variables. This makes `schema.ts:170`'s "one
  record, one look" claim not fully true today: the packet page is a frozen snapshot of
  whatever the palette WAS when that code was written, not a live reference to it.
- **`packages/core/src/export.ts:325-337`** (`EMAIL_HIGHLIGHT`/`EMAIL_COLOR`) — the
  Newsletter's `export.email-html` preset needs its own literal-hex maps for the same
  reason email clients strip `<style>` blocks and CSS variables entirely.

**A converging argument for the corpus's own "give the marks their own tokens" fix**,
found by cross-referencing the SAME-DAY pronunciation-reshaping grounding
(`pronunciation-reshaping-grounding-2026-08-22.md`): the marks ladder's anchor rungs
(1–5) have independently been found to have almost no `--w-chart-*` budget left
(`--w-chart-1` is the find-hit accent, `--w-chart-5` is refused as verdict-red, the
remaining four are already split across five anchored-record kinds by colour alone,
pinned by `marks.priority.test.ts`). Expanding the SAME token family for a highlight
yellow would tighten an already-tight, unrelated budget for no reason — rung 6 (the
writer's own formatting) is explicitly "a different kind of thing" from rungs 1–5
(`marks.css:288-299`). A dedicated `--w-highlight-*`-style family avoids both problems.

## Sixth pass, 2026-08-27 — where a low-frequency INSERT action belongs (quick-confirm)

Grounds `reference/owner-feedback-2026-08-27.md` item 15's second half: the breath mark
is reachable only from the Insert menu and the selection right-click
(`commands.ts:1236-1252`, `contextMenus.ts:139`) — no toolbar row, no shortcut — and the
owner asks why it "can't be anywhere else." Quick-confirm, reusing rather than repeating
the toolbar-content passes above (first/third pass: the common core is bold/italic/
underline/strikethrough/heading/lists/link; colour is "the LEAST universal item, always
opt-in"; Final Draft's own floating toolbar — the genre's closest comparator — carries
ONLY B/I/U/Strikethrough plus an Element selector, nothing else) and the fifth pass
(object-creation stays OUT of an unprompted floating bar almost everywhere; Notion's own
selection bar carries exactly ONE object-creation button, Comment).

**CONFIRMED, by the same evidence already in this file: a toolbar is for HIGH-frequency,
reached-for-constantly actions, and a low-frequency insert-a-marker action does not
belong there.** No toolbar surveyed in any of the five prior passes carries an
insert-a-footnote, insert-a-comment, or insert-a-special-mark button — Word and Docs both
keep "Insert footnote"/"Insert comment" in their Insert menu (Word: Insert ▸ Footnote,
Ctrl+Alt+F; Docs: Insert ▸ Footnote, Ctrl+Alt+F; Insert ▸ Comment, Ctrl+Alt+M — both
confirmed from Microsoft's and Google's own keyboard-shortcut help pages, checked
2026-08-27) — a **menu row plus a keyboard shortcut**, never a toolbar button, is the
convention for exactly this class of action (attach a small, occasional marker to a
point, not a selection-wide format). This matches the breath mark's own shape (a POINT
mark, not a selection format, per `commands.ts:1237`'s own comment) precisely.

**The gap, then, is not the ABSENCE of a toolbar button — it is the absence of the
keyboard shortcut half of the convention.** Word's Ctrl+Alt+F and Ctrl+Alt+M are real,
shipped, memorisable shortcuts for exactly this action class; the breath mark has none
(`commands.ts:1243`'s command carries no `shortcut` field, confirmed by inspection). The
fix the evidence points to is adding a shortcut to the existing Insert-menu row — matching
the convention exactly — not adding a toolbar button, which the evidence argues against.

**T6 is the other real route.** A slash-menu (`/`) is exactly the third insertion route
real editors ship alongside menu+shortcut for this class of action (Notion's own `/`
menu lists footnote/comment-shaped items) — see T6's own entry below for the landscape;
this pass only confirms the toolbar is the wrong surface, not that a slash menu is the
only right one.

Checked 2026-08-27.

---

## Seventh pass, 2026-08-27 — when a real tool makes the TOOLBAR the action home, what
## does it carry, and how does overflow work?

Grounds `reference/build-wave-grounding-2026-08-27.md` §G2, on the owner's "all actions
should be in the toolbar." This pass asks the question straight: in the tools already
surveyed here, when does the toolbar carry MORE than pure character formatting, and what
is the shape of "more" — is it everything, or a bounded set with an overflow route?

### What the already-surveyed toolbars carry BEYOND formatting, re-read for this question

- **Google Docs' single persistent toolbar** (first pass, above) already carries, past
  the formatting cluster: **Insert link, Add comment** — object-creation/reference
  actions sitting directly in the one formatting bar, no tab switch needed. This is the
  studio's own nearest toolbar precedent for "insert cluster beside formatting," and the
  shipped `FormattingToolbar.tsx` already matches it exactly (marks, then Link, then
  Comment, per its own header comment, "Google Docs' arrangement").
- **Word's ribbon** genuinely does split by TAB, confirmed again from the first pass:
  Home carries formatting only; Insert (a **different tab**, not a different area of the
  same bar) carries object-creation — Table, Pictures, Shapes, Link, Comment, Header/
  Footer, Text Box, Symbol; Review carries Comments/Track Changes. Word's own answer to
  "make the toolbar the action home" is not one bar with everything on it — it is
  SEVERAL bars (tabs), each scoped to one activity, switched by clicking the tab label.
  This is a real, citable divergence from a single do-everything bar, not a smaller
  version of Docs' shape.
- **Final Draft's floating/relocating toolbar** (third pass, above): B/I/U/Strikethrough
  plus an Element selector — nothing else. The genre's own closest comparator carries the
  SMALLEST action set of anything surveyed, not the largest.
- **TipTap's Simple Editor template**, **Lexical's playground toolbar** (third pass,
  above): both real, shipped, "the toolbar is the action home" reference UIs for their
  engines, and both stop at formatting + a bounded Insert dropdown (Lexical) or a Link
  popover (TipTap) — neither lists every possible editor command as a toolbar button.
  Lexical's own "Insert" dropdown is itself an OVERFLOW mechanism: a single toolbar
  button that opens a list of less-frequent insertable objects, rather than one button
  per object.

### The overflow/"more" convention, checked directly (new to this corpus)

**CONFIRMED, a real, named, actively-documented design-system pattern** — PatternFly's
own published Toolbar and Overflow-menu guidelines (`patternfly.org/components/
overflow-menu` and `.../toolbar`, fetched 2026-08-27): a responsive toolbar keeps a
SMALL set of primary actions always visible and moves the rest into an overflow control
once the available width is exceeded, explicitly naming the trigger as either a
double-chevron (`»`) or a kebab (⋮) icon — "avoid having more than [a few] actions fully
displayed within a toolbar... reserve the rest for an overflow menu." This is the
general, cross-vendor shape of what the brief called "the '…' overflow chevron
convention": a real, standard mechanism for "more actions live behind one button," not
an invented affordance.

### Reading this against the sixth pass's own finding, immediately above

The sixth pass (this same file, "where a low-frequency INSERT action belongs") already
established, from Word's and Docs' OWN Insert-menu-plus-shortcut convention for a
point-insert action (footnote, comment): **a toolbar is for high-frequency, reached-
for-constantly actions; a low-frequency insert-a-marker action does not belong there in
ANY toolbar surveyed, including Docs' own generous one.** That finding is not
overturned by this pass — it is sharpened. Every real "action home" toolbar checked
across both passes, from Docs' single bar to Word's tabbed ribbon to Lexical's
playground, draws the SAME line: formatting (universal) plus a SMALL, bounded set of
frequently-reached-for object/reference actions (link, comment — near-universal;
occasionally image/table) sit in the toolbar directly; everything else that is real but
occasional (footnotes, less-common inserts, markers) lives in a menu, a keyboard
shortcut, or — where the toolbar itself is the OFFICIAL home for an occasional action —
behind a bounded overflow control, never as its own permanently-visible button.

### The honest tension this pass exists to name

**The owner's literal words — "all actions should be in the toolbar" — read as
"every command the registry has should be a toolbar button." No tool surveyed across
seven passes of this corpus does that, and the evidence above says plainly why: Word
tabs its ribbon rather than listing everything in one bar; Docs, TipTap and Lexical each
stop at formatting plus a small, bounded insert cluster; Final Draft (the genre's own
closest comparator) carries the SMALLEST set of any tool checked; and every toolbar wide
enough to need one uses an overflow control rather than an ever-growing row of buttons.**
The evidenced form of "the toolbar is the action home" is: (1) formatting, always
visible; (2) a small, bounded, high-frequency insert/reference cluster, always visible,
matching what this studio's toolbar already ships (Link, Comment); (3) an overflow
control — a single button, PatternFly's own named pattern — for the REST of the
registry's actions that are real, useful, and belong to "things you do to this
document," reached in ONE more click rather than a menu detour; and (4) actions that are
rare enough that even overflow is the wrong home (breath mark, pronunciation, DNT — the
sixth pass's own finding) keep their menu-row-plus-shortcut, unmoved. This is a
REFINEMENT of the owner's directive against real evidence, not a rejection of it — every
studio action becomes reachable from the toolbar (directly, or one overflow-click away),
which is the underlying intent the words point at; what the evidence refuses is a
toolbar so long it stops reading as one bar, which no real tool in seven passes of this
survey ships.

Checked 2026-08-27.
