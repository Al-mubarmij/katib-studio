# Apple Pencil and hardware gestures in Safari on iPad

**Provenance:** Opus 5.5 · subagent · 2026-10-09

Gathered for roadmap row 46, `pencil` (the owner's order of 2026-10-09). It enters the plan through ADR 0252. Every quotation was read on 2026-10-09 at the address given. A line marked "secondary" was not read at its first source, and says why. WebKit source lines are from `main` of github.com/WebKit/WebKit on that day.

The short of it: the iPad's own handwriting feature, Scribble, already writes into a web page's editable text, in English and in Arabic. A page cannot switch it on, tune it or choose its language. A page can only stand in its way, or stay out of it. The Pencil's squeeze and double tap never reach a web page.

## 1. Scribble: what it is and what its gestures are

- Apple, iPad User Guide for iPadOS 27, "Enter text with Scribble on iPad" (https://support.apple.com/guide/ipad/enter-text-with-scribble-ipad355ab2a7/ipados): "Write with Apple Pencil in any text field, and Scribble automatically converts your handwriting into typed text." "Scribble even works when your handwriting extends beyond the edges of the text field." "Scribble converts your handwriting to text directly on your iPad, so your writing stays private."
- The gestures, same page, in full:
  - "Delete a word: Scratch it out."
  - "Insert text: Touch and hold in a text area, then write in the space that opens."
  - "Join or separate characters: Draw a vertical line between them."
  - "Select text: Draw a circle around the text or underline it to select it and see editing options. To change the selection, drag from the beginning or end of the selected text."
  - "Select a word: Double-tap the word."
  - "Select a paragraph: Triple-tap a word within the paragraph, or drag Apple Pencil over the paragraph."
- The toolbar, same page: "To use an action shortcut, tap the Scribble toolbar. Available actions depend on the app you're using, and may include the Undo button, the Show Keyboard button, and more." It can be set to "Auto-minimize".
- Off switch, same page: "Go to Settings > Apple Pencil, then turn off Scribble." It is the writer's switch, for the whole iPad.

## 2. Scribble's languages: Arabic is one of them

- Apple, "iOS and iPadOS Feature Availability", section "Apple Pencil: Scribble" (https://www.apple.com/ios/feature-availability/#apple-pencil-scribble), "Available on iPadOS", the whole list as read: Arabic, Cantonese (Traditional), Chinese (Simplified), Chinese (Traditional), Czech, Danish, Dutch, English (Australia, Canada, India, Ireland, New Zealand, Singapore, South Africa, United Kingdom, United States), Finnish, French (Belgium, Canada, France, Switzerland), German (Austria, Germany, Switzerland), Indonesian, Italian (Italy, Switzerland), Japanese, Korean, Malay, Norwegian, Polish, Portuguese (Brazil, Portugal), Romanian, Russian, Spanish (Latin America, Mexico, Spain), Swedish, Thai (Thailand), Turkish, Ukrainian, Vietnamese.
- **Arabic is on the list.** The same page lists Arabic under "Searchable Handwriting", "Copy Handwriting as Text" and "Data Detectors" too.
- Arabic is **not** on the three Notes "Smart Script" lists (auto-refine, proofread, reflow). Smart Script tidies ink that stays ink, in Notes only. It is not text entry and no web page gets it.
- When Arabic arrived: iPadOS 17. Secondary: a search summary of Apple Community thread 255134885; Apple's own release page for iPadOS 17 was not found. The current list above is the fact the decision rests on.
- How the writer picks the language: Apple, Pages User Guide for iPad (Pages 15.4), "Use Apple Pencil with Pages on iPad" (https://support.apple.com/guide/pages-ipad/use-apple-pencil-with-pages-tan36493d985/15.4/ipados/1.0): "Change to another supported language: Touch [the language button] in the toolbar, then tap the language you want to use (you must have already added the keyboard in Settings > General > Keyboard > Keyboards)." And: "If you turn off Scribble in Settings, or a language that supports Scribble isn't in your language list, the Scribble tool does not appear in the toolbar."
- So Scribble's language follows the iPad's keyboards, chosen by the writer in Scribble's own toolbar. WebKit reads the current input language only to set a new empty line's direction when Return is pressed (`WKContentViewInteraction.mm`, `insertText:`: `options.directionFromCurrentInputMode` from `self.textInputMode.primaryLanguage`; `WebPageCocoa.mm` line 2168 on applies it only when `text == "\n"` and the caret is on an empty line). Nothing in that path reads the element's `lang`. **A page cannot choose Scribble's language.**

## 3. Scribble in a web page: what WebKit does

- Apple, WWDC 2020 session 10106, "Meet Scribble for iPad" (https://developer.apple.com/videos/play/wwdc2020/10106), transcript: "Standard Text Controls are things like text fields, text views, and search fields that you can get from UIKit. It also includes standard editable web content and forms in web pages through WebKit. The great news is that all of these work out of the box." "password fields are not supported by Scribble".
- Apple, Human Interface Guidelines, "Apple Pencil and Scribble" (https://developer.apple.com/design/human-interface-guidelines/apple-pencil-and-scribble): "By default, Scribble works in all standard text components — such as text fields, text views, search fields, and editable fields in web content — except password fields."
- How WebKit finds where the pen is writing. `Source/WebKit/UIProcess/ios/WKContentViewInteraction.mm`: the web view installs one `UIIndirectScribbleInteraction` (`setUpScribbleInteraction`, line 12692) and answers its question "which elements are in this rectangle" with `_requestTextInputContextsInRect:` (line 12721). `Source/WebKit/WebProcess/WebPage/ios/WebPageIOS.mm` line 4476, `textInputContextsInRect`, returns `m_page->editableElementsInRect(searchRect)`, each with its `boundingBoxInMainFrameViewCoordinates()`. Then `focusTextInputContextAndPlaceCaret` focuses the element and puts the caret at the pen's point.
- **What follows for a page:** Scribble writes where an editable element's box is. A stroke that starts over blank page outside every editable box has no element to go to.
- There is no web API for Scribble: no attribute, no event, no CSS property. `UIScribbleInteraction` and `UIIndirectScribbleInteraction` are UIKit classes for native apps (same WWDC session).
- The same session and the HIG give the rules an app is asked to keep. HIG, same page, in full where a writing page can act on them:
  - "Make Scribble available everywhere people might want to enter text. ... For example, in Reminders, it's natural for people to create a new reminder by writing it in the blank space below the last item, even though the area doesn't contain a text field."
  - "If you use a custom text field in your app, avoid making people tap or select it before they can begin writing."
  - "Avoid distracting people while they write. ... it's best to avoid displaying autocompletion text as people write in a text field ... It's also a good idea to hide a field's placeholder text the moment people begin to write".
  - "While people are writing in a text field, make sure it remains stationary."
  - "Prevent autoscrolling text while people are writing and editing in a text field."
  - "Give people enough space to write. A small text field can feel uncomfortable to write in."
  - "Let people choose when to switch between Apple Pencil and finger input. ... ensure that your app's controls respond to Apple Pencil so people don't have to switch to using their finger to activate them."

## 4. Pointer events from the Pencil

- `Source/WebCore/dom/ios/PointerEventIOS.cpp`: `m_pointerType` is `pen` when the touch's type is `Stylus`, else `touch` (line 117). `m_pressure` is the touch's force (116). `m_twist`, `m_azimuthAngle`, `m_altitudeAngle` come from the touch, and `tiltX` and `tiltY` are worked out from the two angles (126 to 133).
- So a page gets, for a Pencil on the glass: `pointerType: "pen"`, `pressure`, `tiltX`, `tiltY`, `altitudeAngle`, `azimuthAngle`, `twist`. These shape a drawn stroke. A page of text has no use for them.
- Hover. WebKit blog, "WebKit Features in Safari 16.1", Jen Simmons, 24 October 2022 (https://webkit.org/blog/13399/webkit-features-in-safari-16-1/): "The new iPad Pro supports hover with Apple Pencil. In web browsers, users see hover states for links, animations, and more. Hover on iPadOS is yet another example of how structuring code using feature detection, instead of device or UA detection, helps future-proof websites and web apps."
- `Source/WebKit/UIProcess/ios/WKMouseInteraction.mm`: a `WKPencilHover` hover recognizer for `UITouchTypePencil` (lines 159 to 168), and the events it makes carry `pointerType` `pen` (lines 249 to 255, under `ENABLE(PENCIL_HOVER)`). A hovering Pencil reaches a page as mouse and pointer events with `pointerType: "pen"` and no button down.
- `Source/WebCore/dom/PointerEvent.h`, `buttonsForType`: a pointer event made from a touch, a Pencil on the glass included, has `buttons` 1, except `pointerup`, `pointerout`, `pointerleave` and `pointercancel`, which have 0. So a pen on the glass has a button down from its first `pointerover`, and a pen held over the glass has none: `buttons` tells the two apart.
- Media queries, `WebPageIOS.mm` lines 4048 to 4081: `hoverSupportedByAnyAvailablePointingDevice()` is true only with a mouse. `pointerCharacteristicsOfAllAvailablePointingDevices()` adds `Fine` when a mouse **or a stylus** is connected. So on an iPad with a Pencil and no mouse: `(pointer: coarse)` and `(any-pointer: fine)` match, `(hover: hover)` and `(any-hover: hover)` do not. **A hovering Pencil cannot be found by a hover media query. It is found by its events.**
- Which iPads hover: Apple's words are "The new iPad Pro" (M2, 2022). Later M-series iPad Pro and iPad Air models with Apple Pencil Pro or Apple Pencil (USB-C) hover too; the model list page (https://support.apple.com/guide/ipad/apple-pencil-compatibility-ipad47ee2e98/27/ipados/27) came back without its table, so the exact list is not quoted here.

## 5. Squeeze and double tap: a web page never sees them

- Apple, UIKit, `UIPencilInteraction` (https://developer.apple.com/documentation/uikit/uipencilinteraction): "An interaction that tells your app when a person double-taps or squeezes Apple Pencil." iOS 12.1 and later. It is a UIKit class.
- WebKit's `WKContentViewInteraction.mm`, the file that installs every interaction of the web view on iOS (16,543 lines), has no `UIPencilInteraction` and no line with "squeeze". The W3C Pointer Events buttons for a pen are a barrel button and an eraser; the Pencil has neither, and squeeze and double tap are not mapped to them.
- HIG, same page as §3: "By default, models of Apple Pencil that support the double-tap gesture respond by toggling between the current tool and the eraser". "Using Apple Pencil Pro, people can squeeze to perform an action. ... people may choose to configure the squeeze gesture to run an App Shortcut instead of app-specific actions."
- Secondary: Apple Developer Forums thread 730985, a developer asking how to hear the Pencil's double tap from JavaScript in Safari; the forum sits behind a browser check and was not read.
- **Verdict: left out by the platform.** Barrel roll reaches a page only as `twist`.

## 6. Known trouble with Scribble in web editors

- Obsidian forum, "Scribble on iPad inserts unexpected line breaks", October 2022 to August 2025, tagged `upstream-bug` (https://forum.obsidian.md/t/scribble-on-ipad-inserts-unexpected-line-breaks/44652). Obsidian's editor is CodeMirror 6 in a web view. Reported: touch and hold to insert "adds a line break which you can't remove without a keyboard"; scratch-out often not recognised; one user found a note "without front matter" behaved "about the same as it does in other apps". Still reported on iOS 18.6.2.
- CodeMirror forum, "Input from pen/stylus", March 2021 (https://discuss.codemirror.net/t/input-from-pen-stylus/2992): Scribble did not write into CodeMirror 5 (a hidden textarea, not editable content); its author: "This is probably never going to work in version 5.x."
- DEV, SkyJin, "iPadOS Scribble Interfering with Apple Pencil Canvas Drawing in Web Browsers", 12 July 2025 (https://dev.to/skyjinxx/ipados-scribble-interfering-with-apple-pencil-canvas-drawing-in-web-browsers-3ba7): with Scribble on, pen strokes on a drawing canvas went missing; turning Scribble off in Settings "immediately fixed the dropped stroke issue". It bears on a page that draws ink, not on a page of text.
- Secondary: Apple Developer Forums thread 662874, "Safari iPadOS14 missing PointerEvents with Scribble" (behind the forum's browser check, not read); thread 837873, garbled accented output from Scribble in some fields on iPadOS 26 (not read).
- ProseMirror: the forum's search and the GitHub issue search for "scribble" in `ProseMirror/prosemirror` both returned nothing on 2026-10-09. No report was found either way. ProseMirror edits real editable content and reads the browser's own changes to it, the shape WWDC 10106 says works; that is all the evidence there is. **Scribble in this studio's page is unproved until it is tried on a real iPad.**

## 7. How writing apps on iPad use the Pencil for text

- **Pages** (Apple, "Use Apple Pencil with Pages on iPad", address in §2). "By default, when you use Apple Pencil in Pages, you enter a view to write, draw, or annotate. If you want to use Apple Pencil for scrolling and selecting objects instead, you can change its default setting." The setting is "Select and Scroll". "Apple Pencil Pro and Apple Pencil (2nd generation) support Double-Tap to Switch." Writing: "Tap Apple Pencil in the body of a word-processing document ... Tap the Scribble tool in the toolbar at the bottom of the screen, then start writing." Its list of gestures is §1's, with "Select text: Circle text or draw a line through it" and "Start a new paragraph: Tap [Return] in the toolbar".
- **Pages, marking up** (Apple, "Annotate a Pages document on iPad", https://support.apple.com/guide/pages-ipad/annotate-a-document-tand3c0ae813/15.4/ipados/1.0): "Smart Annotation marks are connected to and move with the text, object, or table cells where you add them. If you delete the associated text, object, or cells, the annotation is also deleted." Tools: pen, highlighter, eraser. "When you're finished annotating, tap Done". Annotations can be shown, hidden, printed and exported.
- **Notes** (Apple, §1's page): "In the tool palette, tap the Handwriting tool (to the left of the pen). Write with Apple Pencil, and Scribble automatically converts your handwriting into typed text."
- **Word** (Microsoft 365 Insider, "Converting handwriting to text with Scribble in Office mobile apps on iPads", https://insider.microsoft365.com/en-us/blog/converting-handwriting-to-text-with-scribble-in-office-mobile-apps-on-ipads): "you will now see the Scribble Pen icon on the Draw tab". "In Word, try writing a line of text with your Apple Pencil and perform a few gestures to insert text in between words, join and unjoin words, and select and delete text." Its listed languages do not include Arabic. Known issues it names: "Scribble is not available in Word header and footer".
- **Word on Windows** (Microsoft, "Edit your document with natural gestures", https://support.microsoft.com/en-us/office/edit-your-document-with-natural-gestures-7edbcf8e-0004-484d-9b62-501a31c23ee9): the Ink Editor pen: "Circle to select text", "Cross out to delete text", "Join words", "Split words", "Insert a word: Draw a caret", "Make a new line: Draw a backwards L shape". "Use it on Windows touch devices". The same set of acts as Scribble's, made by Word itself, on Windows only.
- **Goodnotes** (secondary: the support pages return a bot wall; from a search summary of support.goodnotes.com articles 7443556793103 and 7443501398671): "Scribble to Erase" and "Circle to Lasso" act on handwriting that stays ink. Goodnotes is an ink notebook; its typed text boxes take the system's Scribble.
- **Ulysses** (secondary: 9to5Mac and AlternativeTo on Ulysses 30, April 2023): sketches drawn with the Pencil are inserted into a text as images. Its text editor is a native text view, so the system's Scribble writes into it.
- **Verdict.** Every one of these takes its handwriting-to-text from the system's Scribble, with Scribble's own gestures. None recognises handwriting itself. Two kinds of app add ink that stays ink: Pages and Word (annotation over a document) and Goodnotes (a notebook). A text-first app (Ulysses, Notes' typed text) adds nothing over Scribble but a drawing it can insert.

## 8. Hardware gestures a browser can see

- Trackpad. Apple, iPad User Guide, "Trackpad gestures for iPad" (https://support.apple.com/guide/ipad/ipad66ce6358/ipados), under "Additional gestures for Magic Trackpad 2, Magic Keyboard for iPad, and Magic Keyboard Folio": "Scroll up or down. Swipe two fingers up or down." "Zoom. Place two fingers near each other. Pinch open to zoom in, or pinch closed to zoom out." "Go Home. Swipe up with three fingers." "Switch between open apps. Swipe left or right with three fingers." "Secondary click. Click with two fingers".
- What reaches a page: the two-finger scroll, as scrolling and `wheel` events; the pinch, as Safari's own zoom of the page and as `gesturestart`, `gesturechange`, `gestureend` (Apple, WebKit JS, `GestureEvent`, https://developer.apple.com/documentation/webkitjs/gestureevent: "Gesture events contain scaling and rotation information"); the secondary click, as `contextmenu`. Three-finger and four-finger swipes are the system's and never reach a page.
- Secondary: Kenneth Auchenberg, "Detecting multi-touch trackpad gestures in JavaScript": Chrome and Firefox report a trackpad pinch as a `wheel` event with `ctrlKey` set; Safari reports `GestureEvent` instead.
- Keyboard. A hardware keyboard's keys reach a page as `keydown` with `metaKey` for Command. Shortcuts Safari keeps for itself (new tab, close tab, and the like) do not. Holding Command shows the system's shortcut list; a web page cannot add rows to it (it lists the app's own `UIKeyCommand`s; secondary: Cult of Mac and MacStories on the iPad's shortcut overlay).
- The Pencil's own hardware gestures are §5: double tap, squeeze, and hover (§4).

### What the owner could have meant by "hardware gestures"

The owner's words, 2026-08-30, kept in the session's note: "the app will support Apple Pencil (English AND Arabic) and hardware gestures", in the browser, with the remark that browser support is limited or unsolved for some.

- **Reading taken: the gestures made on the hardware beside the glass.** First the Pencil's own (double tap, squeeze, hover), since the phrase follows "Apple Pencil" in one breath and "limited or unsolved in the browser" describes them exactly (§5). Second the Magic Keyboard's trackpad gestures and keys, the other hardware an iPad writer has.
- Evidence for it: the order of the words; the owner's own note that the browser is the hard part; and that Apple's guide files exactly these under "gestures" (trackpad) and "double tap and squeeze" (Pencil).
- The other reading, touch gestures on the screen (swipe a row, pull a sheet), is the phone and tablet design's ground (ADR 0247) and was already built there.

## 9. What stays unknown without a real iPad

Automation cannot make a Scribble stroke: Playwright's WebKit is a desktop build with no UIKit, so no Scribble. What a test can do is send pointer events with `pointerType: "pen"` and measure where the editable boxes are. Whether Scribble then writes cleanly into a ProseMirror page, in English and in Arabic, is seen only on a real iPad with a real Pencil.
