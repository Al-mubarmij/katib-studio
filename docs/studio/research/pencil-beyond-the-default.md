# The Apple Pencil beyond the iPad's default: what a page, a shell and the system can do

**Provenance:** Opus 5.5 · subagent · 2026-10-16

§9 and §10 are two Sonnet 5.5 passes, kept whole.

Gathered for the owner's order of 2026-10-16, after trying the studio on an iPad: what ADR 0252 built is the iPad's default, and the Pencil should do things other apps do not. The synthesis, the candidate instruments and their ranking are in [`../reference/pencil-novelty-discovery-2026-10-16.md`](../reference/pencil-novelty-discovery-2026-10-16.md). This entry holds the evidence. It enters the plan only through an ADR.

It extends [`apple-pencil-and-hardware-gestures.md`](apple-pencil-and-hardware-gestures.md) (2026-10-09) and does not repeat it. Where it corrects it, §8 says so.

How it was gathered. §1 to §7 were written by Opus 5.5 from WebKit's source on GitHub (`main`, read 2026-10-16 with `curl` and `gh`), from Apple's frameworks on this Mac (the dyld shared cache and `/System/Library/PrivateFrameworks`, read with `dyld_info`, `grep` and Ghidra 12.1.4), and from the web. §9 (the native shell) and §10 (unorthodox pen use, research, apps, paper practice) are two Sonnet 5.5 subagent passes, kept word for word. Nothing was tried on a real iPad. A line marked "real iPad only" is a claim no automation here can prove.

## 1. What WebKit gives a page for a Pencil on the glass

All from `github.com/WebKit/WebKit`, `main`, read 2026-10-16.

- `Source/WebKit/UIProcess/ios/WKTouchEventsGestureRecognizer.mm`, `_recordTouches:ofType:forEvent:` (lines 285 to 375) and `_touchEventForChildTouch:withParent:` (247 to 283). For a touch of type `UITouchTypeStylus` WebKit copies: `force / maximumPossibleForce` (pressure, 0 to 1), `altitudeAngle`, `azimuthAngleInView:` of the window, `majorRadius`, and `twist` from `rollAngleOrDefault`. For a finger, altitude and azimuth are 0.
- Coalesced and predicted samples: the same function appends `[event coalescedTouchesForTouch:touch]` and `[event predictedTouchesForTouch:touch]` to the event, but only for the first touch in the set (`if (!touchIndex && type == Change)`), under WebKit's own comment "FIXME (284852): Instead of retrieving coalesced and predicted touches from the first touch, we should store them per-touch." With a pen and a finger down together, the pen's in-between samples are lost when the finger is first. Read at source.
- `getCoalescedEvents()` and `getPredictedEvents()` are declared in `Source/WebCore/dom/PointerEvent.h` (lines 138 and 140) and in `PointerEvent.idl`. When they shipped in Safari: `getCoalescedEvents` in Safari 18.2, secondary (a Flutter engine commit, `flutter/engine` #56719, which also says the first build's coalesced events lacked `pointerId` and `target`; WebKit bug 277185 implemented it for iOS in July 2024). `getPredictedEvents`: WebKit bug 264002 is marked fixed; the release that carried it was not found.
- `pointerrawupdate`: not supported. `Source/WebCore/dom/GlobalEventHandlers+PointerEvents.idl` has the line commented out (`// [SecureContext] attribute EventHandler onpointerrawupdate;`), and WebKit's expected result for the WPT test `pointerevent_pointerrawupdate.https.html` is "FAIL pointerrawupdate event is fired". Read at source.
- Barrel roll: `rollAngleOrDefault` returns `touch.rollAngle` only when `_shouldExposeRollAngleAsTwist` is true, which reads the preference `ExposeRollAngleAsTwistEnabled` (`Source/WTF/Scripts/Preferences/UnifiedWebPreferences.yaml`): `status: unstable`, `defaultValue: false`, "Expose Apple Pencil rotation for the `twist` PointerEvent Property". Otherwise twist is π, which `PointerEventIOS.cpp` turns into `floor(180 - 180)` = 0. **A shipping Safari page sees twist 0: no barrel roll.** Read at source.
- `altitudeAngle` and `azimuthAngle` on PointerEvent: `AltitudeAngleEnabled` and `AzimuthAngleEnabled`, `status: stable`, on for Cocoa. Read at source.
- A hovering Pencil: `Source/WebKit/UIProcess/ios/WKMouseInteraction.mm`, `createMouseEventWithType:wasCancelled:` (lines 257 to 328). The event carries position, buttons, modifiers, timestamp and `pointerType` "pen" (`ENABLE(PENCIL_HOVER)`), with force passed as 0. **A hovering pen gives a page its x and y only: no height above the glass, no tilt, no pressure.** Read at source.
- The page cannot tell a held-over pen's height. The native `UIHoverGestureRecognizer.zOffset` (iPadOS 16.1) never reaches it (§9).

## 2. What Scribble does with a stroke over a page, step by step

The mechanism behind every clash between a pen instrument and Scribble, and behind the scratch-out bug.

- Which element a stroke writes into. `WebPage::textInputContextsInRect` (`Source/WebKit/WebProcess/WebPage/ios/WebPageIOS.mm` line 4483) calls `Page::editableElementsInRect` (`Source/WebCore/page/Page.cpp` line 1651). That runs a **rect-based hit test** (`HitTestRequest::Type::CollectMultipleElements`, `ReadOnly`, `Active`) and keeps, for each node hit, its **root editable element**. On a ProseMirror page the root editable is the whole editor, so every stroke anywhere over the writing targets one element: the whole page.
- When the hit test stops. `HitTestResult::addNodeToListBasedTestResultCommon` (`Source/WebCore/rendering/HitTestResult.cpp` line 833): unless the request asks for every element under the point (Scribble's does not), the test stops at the first node whose rect contains the whole search rect (`regionFilled ? Stop : Continue`). **So a non-editable element laid over the writing, larger than the stroke's search rect and hit-testable, hides the editable page from Scribble.** That is a page's one lever to take a stroke away from Scribble without a native shell. Read at source; that it works on a real iPad is real iPad only.
- What a stroke selects or deletes. `WebPage::requestDocumentEditingContext` (`WebPageIOS.mm` line 4193). When UIKit asks for the text inside a rect of a known element, WebKit takes `rangeOfInterest.start = closestEditablePositionInElementForAbsolutePoint(element, rect.minXMinYCorner())` and `end = …(rect.maxXMaxYCorner())`, then swaps them if they come out reversed. The range is **from the stroke rect's top-left corner to its bottom-right corner, in document order, inside the one editable element.** Read at source.
- How the selection is then moved. `WebPage::updateSelectionWithDelta` (`WebPageIOS.mm` line 4115) shifts the current selection by a character delta counted with `characterRange` over the whole root editable element, then `setSelectedRange(..., UserTriggered::Yes)`. UIKit computes the delta from the text it was given; WebKit applies it to whatever the selection is when the message arrives. Read at source.
- Scribble's own decision of which characters a scratch-out covers lives in PencilKit (§5): `PKScratchOutController`, `segmentationRangesForScratchOutPoints:`, `polygonSetForScratchOutStroke:`, `linearScratchOutTestForPoints:threshold:cutIndex:`, and `PKTextInputHandwritingController`'s `_applySelectOrDeleteGestureOfType:completion:`. Names read from the dyld cache on this Mac. What they compute is in §6.
- Insertion while writing: `_shouldSimulateKeyboardInputOnTextInsertion` returns `[_scribbleInteraction isHandlingWriting]` (`WKContentViewInteraction.mm` line 7095), so text Scribble inserts reaches the page as simulated key input (`beforeinput` and `input` events), like typing. Read at source.
- Scribble's interaction is installed once, on WebKit's content view (`setUpScribbleInteraction`, `UIIndirectScribbleInteraction`, line 12697). WebKit implements six delegate methods: elements in a rect, is focused, focus if needed, frame for element, will begin writing, did finish writing (lines 12726 to 12765). It does not implement UIKit's `shouldBeginAtLocation` or the private hit-tolerance methods, so a page has no say in where Scribble begins.
- Known field fixes, from the web:
  - Mike Kasprzak, "iOS 14 Safari Scribble bug", October 2020 (https://mikepk.com/2020/10/iOS-safari-scribble-bug/, read 2026-10-16 at source, paraphrased by the fetch tool): with Scribble on, pointer events from a Pencil go missing on a drawing surface; the fix was `preventDefault` in a `touchmove` listener on the target. `touch-action: none` and `user-select: none` alone did not fix it.
  - Excalidraw issue 3502, "Free hand drawing on the iPad is inconsistent" (https://github.com/excalidraw/excalidraw/issues/3502, read at source through `gh`): users report every other stroke lost; turning Scribble off fixed most of it ("80% of the time vs maybe 50% before"); the maintainers had stopped calling `preventDefault` on pointer down to fix an embedding issue.
  - tldraw, `packages/editor/src/lib/hooks/useFixSafariDoubleTapZoomPencilEvents.ts` (read at source through `gh`): a `touchstart` and `touchend` listener calls `preventDefault` for pen events so a pen double tap on the glass does not open Safari's zoom window. tldraw's `pen-mode.mdx`: the first `pen` pointer turns on a pen mode that drops finger and mouse input on the canvas, with an "Exit pen mode" button as the only way out.
  - `tenenmatt/obsidian-glyphs` (§10 Part 3): on iPadOS, `preventDefault()` on `pointerdown` does not cancel the matching `touchstart`; a stylus touch carries `touch.touchType === "stylus"`.

## 3. Every iPad browser is WebKit

- On iPadOS, Chrome, Edge, Firefox and Orion are WebKit with their own interface, so a page gets exactly §1 and §2 in each. Wikipedia, "Google Chrome" (https://en.wikipedia.org/wiki/Google_Chrome, read 2026-10-16 through a search summary, secondary): the iOS and iPadOS versions use WebKit.
- The EU route (BrowserEngineKit, iOS 17.4, the Digital Markets Act): as of June 2026 no browser with its own engine had shipped on iOS. Microsoft's Edge team showed a Blink prototype built on BrowserEngineKit about 30% faster than Safari in Speedometer 3.1; Google and Mozilla had prototypes and had not released them. GIGAZINE, 18 June 2026 (https://gigazine.net/gsc_news/en/20260618-blink-on-ios/) and AppleInsider, 17 June 2026 (https://appleinsider.com/articles/26/06/17/blink-has-a-big-speed-advantage-against-webkit-in-browser-tests), both through a search summary, secondary.
- What a Blink build would add for a pen: `pointerrawupdate` and per-touch coalesced events, which Blink has on other platforms. It would add no double tap, squeeze or Scribble control: those are UIKit, and no web API carries them in any engine. The browser itself, being a native app, could hear them; none exposes them to pages.
- Verdict: **the browser route adds nothing a writer outside the EU can use today.** Re-check when a Blink or Gecko build ships.

## 4. A page cannot pick up the Pencil's own gestures, in any browser

- No engine maps `UIPencilInteraction` to a web event. `WKContentViewInteraction.mm` has no `UIPencilInteraction` (re-checked 2026-10-16). The lowercase `onsqueeze`, `onsqueezestart` and `onsqueezeend` found in the system's strings belong to WebXR (`Source/WebCore/Modules/webxr/WebXRSession.idl`), a headset controller's squeeze, not the Pencil's.
- A Home Screen web app gets nothing more than Safari for the Pencil (§9 §4).

## 5. What the system itself holds, read on this Mac

Apple's frameworks for Mac Catalyst sit unencrypted in the dyld shared cache (`/System/Volumes/Preboot/Cryptexes/OS/System/Library/dyld/dyld_shared_cache_arm64e`, macOS of 25 June 2026). Read for interoperability only; no Apple code is copied into the studio. The iPad's own copies are not on this Mac; what follows is the Mac's copy, and what only runs with a Pencil on an iPad is marked.

- **Scribble is PencilKit.** The handwriting-to-text machinery is PencilKit's `PKTextInput…` family: `PKTextInputInteraction`, `PKTextInputHandwritingController`, `PKScratchOutController`, `PKTextInputReserveSpaceController` (the "touch and hold to open a space"), `PKTextInputLanguageSelectionController`, `PKTextInputElementsFinder`, `PKTextInputDrawingGestureRecognizer`, and the selectors `_applySelectOrDeleteGestureOfType:completion:`, `segmentationRangesForScratchOutPoints:`, `polygonSetForScratchOutStroke:`, `strokesFilteredByBoundingBoxComparisonOfStrokes:withScratchoutStroke:`, `linearScratchOutTestForPoints:direction:origin:threshold:cutIndex:`, `pencilTextInputInteraction:requestTextInputElementsInRect:completion:`. Read from the cache's strings with `grep -a`.
- **The recogniser is CoreHandwriting**, a private framework (`/System/Library/PrivateFrameworks/CoreHandwriting.framework`). Its exported classes include `CHRecognizer`, `CHScratchOutRecognitionResult`, `CHScribbleRecognitionResult`, `CHSketchRecognizer` with results for ellipse, rectangle, triangle, pentagon, star, heart, line, outlined arrow and "Manhattan" line sketches, `CHMathRecognizer`, `CHReflowQuery`, `CHTextSynthesizer…` (the handwriting synthesis behind Smart Script) and `CHStrokeGroupingManager`. Read with `dyld_info -exports`.
- **Arabic is in Apple's handwriting model, harakat included.** The framework's resources hold `ctc_ar.bundle` (a Core ML model) and `ctc_ar.codemap`, a table of 220 output characters. Decoded on 2026-10-16: 68 are in the Arabic blocks, including all eight harakat U+064B to U+0652 (the three tanween, fatha, damma, kasra, shadda, sukun), the Arabic-Indic digits U+0660 to U+0669, and پ چ ڤ ک گ ی. So the system's recogniser can read written diacritics. Whether Scribble passes them into a text field is real iPad only.
- A small model `gd.bundle` takes a 48×48 image and returns two classes, and `is.bundle` returns eleven. Their purpose is not named in the files; a gesture detector and a script classifier are guesses, marked as guesses.
- **Squeeze and hover in UIKit, beyond the public API.** UIKitCore's strings hold `_squeezeWithPhase:withPage:withUsage:withVersion:withStage:withTransition:withNextThreshold:withPressedThreshold:withReleasedThreshold:withNormalizedForce:withNormalizedForceVelocity:` and `_UIPencilInteractionSqueeze` initialised with `normalizedForceVelocity`: the squeeze is an analogue force inside the system, while the public `UIPencilInteraction.Squeeze` gives only a phase and a hover pose. Also `DoubleSqueeze` and `LongSqueeze`, `BKSqueezeForSystemShortcutEnabled`, `squeezeSettingStateCanvas` and `squeezeSettingStateSystem`, `allowDoubleTapOnlyWithPencilHover`, `_shouldTrackHoverLocationForPencilTapActions`, `_scribbleInteraction:hitToleranceInsetsForElement:defaultInsets:` (Scribble reaches past an element's edge by a default inset), and PencilKit's `recordStrokeWithInk:rollAngleDelta:` and `PK_rollAngle` (PencilKit records barrel roll in a stroke). All private. App Store guideline 2.5.1: "Apps may only use public APIs" (§9 §5).
- Ghidra 12.1.4 was used to load PencilKit (Catalyst copy) out of the cache: 1,793 functions before analysis. The analysis did not finish; §6 says why.

## 6. What Ghidra did not show of the scratch-out

Nothing. Ghidra 12.1.4 (headless, 5 GB of heap) loaded PencilKit's Catalyst copy out of the shared cache by its file-system path and listed 1,793 functions before analysis. Full analysis ran for more than eight minutes and was still running when this Mac (8 GB) ran out of memory and the desktop app went down; no function was decompiled. It was not run again: one dylib's analysis needs more memory than this machine can spare beside the studio's own work (HANDOFF 10a).

So the scratch-out's real rules (how far past the stroke's box a character still counts, whether the range is trimmed to the characters the strokes cross, how a line through text is told from a scratch-out) stay unread. The selector names in §5 say the shape of it: a scratch-out is segmented into ranges from its points (`segmentationRangesForScratchOutPoints:`), strokes are filtered by comparing bounding boxes with the scratch-out's (`strokesFilteredByBoundingBoxComparisonOfStrokes:withScratchoutStroke:`), and a straight scratch is tested against a threshold (`linearScratchOutTestForPoints:direction:origin:threshold:cutIndex:`). Those names are evidence of what exists, not of what it does. A logging page on a real iPad answers the studio's question faster than the decompiler would (reference §5).

How to run it again on a machine with 16 GB or more: import the dylib with Ghidra's `ProgramLoader` from its FSRL inside the shared cache, wrap `analyzeAll` in a transaction, then decompile the functions whose names hold `ScratchOut`. The script used is not kept in the repository; it holds no Apple code.

## 7. A reverse-engineering run on a closed web app

- REA 6.5.0 (`rea-agents`), `analyze-web-bundle` against Photopea (https://www.photopea.com/, closed source, no sign-in, pressure-aware) in headless Chrome for Testing 151 over a loopback debugging port, 2026-10-16. It captured one 1,978-byte script, the landing page's loader; the editor's code loads later and outside the observation window, so nothing about its pen handling was learned. Recorded so the run is not repeated the same way. The open-source pen apps (tldraw, Excalidraw) were read at source instead (§2, §10).

## 8. Where this corrects the 2026-10-09 note

- §4 there: "a page gets … `twist`". It gets the property, always 0 in shipping Safari (§1 here).
- §5 there: "Barrel roll reaches a page only as `twist`." It does not reach a page at all unless WebKit's unstable flag is on.
- §5 there: squeeze and double tap are "left out by the platform". True for a page in every iPad browser. A native shell hears both and can pass them to the same page (§9).
- §4 there lists the hover. Add: a hovering pen gives position only; height, tilt and pressure stay native (§1).
- `broadcast-rundowns-status-and-delivery-marks.md` §3 found no source that tells breath from pause. One source does (Peter Drew, §10 Part 4): a small slash for a breath, a larger one for a pause, two or more for a long pause. One source, so it softens the finding.

## 9. The native shell: Sonnet 5.5 pass, kept whole

Sonnet 5.5

# What a thin native iPad shell around the Katib Studio web app unlocks, and what it costs

Research only. I read `CLAUDE.md`, `docs/studio/research/apple-pencil-and-hardware-gestures.md` and `docs/studio/research/INDEX.md`, and wrote nothing in the repo. The index has no entry on a native shell, so everything below is new. I did not repeat what the 2026-10-09 note settled (Scribble works in the page; squeeze and double tap never reach WebKit).

Every entry has its URL and the date read, 2026-10-16. Each is marked "read at source" or "secondary (why)". GitHub entries were read through `gh api` and are file contents read at source. I did not run any of the code, and nothing was tried on a real iPad. Where a fact is unsure, it says so.

## The short answer

**What a shell unlocks that a page cannot have**
- Double tap and squeeze (Pencil Pro), each with the Pencil's hover point and the writer's own Settings choice.
- Hover height and roll angle at the moment of a tap or squeeze.
- Pencil Pro haptics.
- Control of Scribble: switch it off over the page for a pen mode, and switch it back on.
- PencilKit ink, and on iPadOS 27, PencilKit's handwriting-to-text.
- A route to Vision text recognition.

**What it does not unlock**
- Pressure, tilt, hover position, 240 Hz samples and coalesced events already reach the page as pointer events. The shell adds nothing there.
- No public API reads Pencil battery or the Pencil Pro gyroscope.

**What it costs**
- $99 a year, App Review under guideline 4.2, and every native-only feature becomes a second code path.
- Local-first data can come out different inside the shell, because it is a separate web store from Safari's. The service worker needs a special setting to run at all.
- No project I found does this for a writing app. Every Pencil bridge I found is for drawing or reading apps.

## 1. Native APIs a shell can bridge into a WKWebView

All Apple pages were fetched on 2026-10-16 from `developer.apple.com/documentation/...` as `.md`. Each is **read at source**.

- **`UIPencilInteraction`** (https://developer.apple.com/documentation/uikit/uipencilinteraction)
  - Availability: iOS and iPadOS 12.1+.
  - Doc line: "An interaction that tells your app when a person double-taps or squeezes Apple Pencil."
  - Overview: create it "with a corresponding delegate object. Then, add the interaction to your app's view."
  - Members: `preferredTapAction` and `preferredSqueezeAction` are class properties, "as specified in the Settings app". `isEnabled`. `prefersPencilOnlyDrawing`. `prefersHoverToolPreview`.
  - Related article, "Handling double taps from Apple Pencil" (https://developer.apple.com/documentation/applepencil/handling-double-taps-from-apple-pencil): "When possible, perform the preferred action to provide a consistent user experience across apps that support double taps."
- **`UIPencilInteraction.Squeeze`** (https://developer.apple.com/documentation/uikit/uipencilinteraction/squeeze)
  - Availability: iOS and iPadOS 17.5+.
  - Members: `timestamp`, `phase` (began, changed, ended, cancelled) and `hoverPose`.
  - "Handling squeezes from Apple Pencil" (https://developer.apple.com/documentation/applepencil/handling-squeezes-from-apple-pencil): "Only Apple Pencil Pro supports squeeze interactions." The writer picks the action in "Settings > Apple Pencil > Actions > Squeeze".
  - The same article says the writer can also set squeeze "to perform any App Shortcut". It does not say whether the app still hears the squeeze then. I did not find out, so that is **unknown**.
- **`UIPencilInteraction.Tap`**: the 17.5 replacement for `pencilInteractionDidTap`. It carries `hoverPose`. Seen in the shipped code of Readest and others below.
- **`UIPencilPreferredAction`** (https://developer.apple.com/documentation/uikit/uipencilpreferredaction), iOS 12.1+. Cases: ignore, switchEraser, switchPrevious, showColorPalette, showInkAttributes, showContextualPalette, runSystemShortcut. Apple's example code starts with: "Respect the systemwide preferred action to ignore".
- **`UIPencilHoverPose`** (https://developer.apple.com/documentation/uikit/uipencilhoverpose), iOS 17.5+.
  - Doc line: "Information about the hover pose — such as azimuth, altitude, and hover distance — is available when a person holds a supported model of Apple Pencil close to the screen during a double tap or squeeze."
  - Members: `location` ("in view's coordinate space"), `altitudeAngle`, `azimuthAngle`, `rollAngle`, `zOffset`.
  - `location` is in the view's points. Whether it equals the page's `clientX` and `clientY` is **unconfirmed**. Two projects flag it as a thing to check on a device (Froglight and Lucid Sentence, below).
- **Barrel roll, `UITouch.rollAngle`** (https://developer.apple.com/documentation/uikit/uitouch/rollangle): iOS and iPadOS 17.5+, visionOS 1.2+. "For models of Apple Pencil that don't support barrel-roll angle data, the value of this property is `0`." A shell could send it to the page. The page gets it as `twist` only if WebKit's flag is on (from the earlier note).
- **Hover height, `UIHoverGestureRecognizer.zOffset`** (https://developer.apple.com/documentation/uikit/uihovergesturerecognizer/zoffset), iOS and iPadOS 16.1+.
  - Doc line: "This value is `1` at the maximum distance from the screen and approaches `0` as the pointing device gets closer."
  - Sample: https://developer.apple.com/documentation/uikit/adopting-hover-support-for-apple-pencil. It ran on "iPad Pro 11-inch (4th generation) or iPad Pro 12.9-inch (6th generation)" with "Apple Pencil (2nd generation)".
  - The class page says "On iOS, this class doesn't recognize gestures". That is a doc inconsistency for iPad; I did not resolve it.
  - A page already gets hover position as pointer events (earlier note). It gets no hover height. A shell could add it.
- **`UICanvasFeedbackGenerator`** (https://developer.apple.com/documentation/uikit/uicanvasfeedbackgenerator), iOS 17.5+.
  - Doc line: "When using Apple Pencil Pro with a compatible iPad, this type of feedback can provide a tactile response."
  - Two calls: `alignmentOccurred(at:)` and `pathCompleted(at:)`.
  - Rule from https://developer.apple.com/documentation/applepencil/playing-haptic-feedback-in-your-app: "The system then determines whether to play the haptics based on the device, the app state, the amount of battery power remaining". It plays only "When the app is running in the foreground".
  - So it is two named haptic events, not a free haptic engine, and the app is only asking.
- **PencilKit** (https://developer.apple.com/documentation/pencilkit)
  - `PKCanvasView` is iOS 13+. `PKCanvasView.selection` is a `Set<UUID>` of stroke ids.
  - Strokes and points: `PKStroke` and `PKStrokePath`. Per-point force, azimuth, altitude and time come from Apple's guide as repeated in a secondary survey (below). I did not fetch the `PKStrokePoint` page itself (404 on that URL).
  - `PKToolPicker` is the system palette.
  - New in iOS 27: stroke-recognition handwriting, see section 2.
- **Scribble control**
  - `UIScribbleInteraction`, iOS 14+ (https://developer.apple.com/documentation/uikit/uiscribbleinteraction). Doc line: "An interaction for customizing the behavior of Scribble on text input views, or for suppressing it entirely in specific cases."
  - Delegate, `scribbleInteraction(_:shouldBeginAt:)` (https://developer.apple.com/documentation/uikit/uiscribbleinteractiondelegate/scribbleinteraction(_:shouldbeginat:)): "Return `false` to disallow writing at the specified location." Doc line: "Use this callback to temporarily suppress Scribble in text input views if your app supports drawing over text or special interaction when using Apple Pencil. In cases like this, consider providing a UI for the user to toggle between drawing and handwriting."
  - Also `scribbleInteractionShouldDelayFocus`, `willBeginWriting` and `didFinishWriting`.
  - `UIScribbleInteraction.isPencilInputExpected` (iOS 14+) reports that "the user is likely to use Apple Pencil and handwriting instead of the keyboard".
  - `UIIndirectScribbleInteraction`: `.../uiindirectscribbleinteraction.md` returned 404 on that URL, so I did not read its own page. The sample "Customizing Scribble with Interactions" (https://developer.apple.com/documentation/pencilkit/customizing-scribble-with-interactions, iOS 14+) is a page stub only.
  - So an app can switch Scribble off. The two real projects below show how, and that it is awkward over a web view.
- **Coalesced, predicted and estimated touches, 240 Hz.** The Apple doc pages I fetched did not cover these.
  - One secondary survey states them (https://github.com/swiftsaneai/sanenotes/blob/main/docs/research/sources/apple-pencil-ipados-capabilities.md): secondary, a 0-star repo that marks its own unconfirmed lines "(unverified)".
  - For the web: Safari on iOS has `PointerEvent.getCoalescedEvents` from 18.2. Secondary (search summary of WebKit bug 277185, https://bugs.webkit.org/show_bug.cgi?id=277185, and a Flutter engine commit; MDN's compat table was empty when fetched). The same summary says the first iOS version returned coalesced events without `pointerId` or `target`.
  - `getPredictedEvents` support: not found.
  - So 240 Hz detail is largely a web feature already. A shell is not needed for it.

**Two real implementations of Scribble control over a WKWebView**
- Froglight (`ghedo44/froglight-shipaton-2026`, 0 stars, pushed 2026-09-29, Tauri 2 plugin). File: https://github.com/ghedo44/froglight-shipaton-2026/blob/4a3d03606bb54fc705e86192e2c77c712188e412/apps/native/src-tauri/plugins/froglight-stylus/ios/Sources/FroglightStylusPlugin.swift. **Read at source.**
  - It attaches a `UIScribbleInteraction` whose `shouldBeginAt` returns false while the page says it is in drawing mode.
  - Its comment: "WebKit installs UIIndirectScribbleInteraction on its content subview. A UIScribbleInteraction on the outer WKWebView cannot veto that path."
  - So it walks the subviews and removes WebKit's `UIIndirectScribbleInteraction`, using public types only, and puts it back for text mode.
  - It calls this "no private selectors, class names or gesture recognizers".
  - Whether this works on a device is unproven. It notes that physical validation is still to do.
- ReconNotes (`seastwood/reconnotes`, 0 stars, pushed 2026-10-16, Capacitor). File: https://github.com/seastwood/reconnotes/blob/0dc21c13730290aaf6aac603e41c6ae4c75e361e/apps/web/ios/App/App/SceneDelegate.swift. **Read at source.**
  - It adds a `UIScribbleInteraction` (delegate vetoes) to the scroll view and to the `WKContent…` subview.
  - Its comment says it must be removed again for Scribble to work: "while attached it takes over from WebKit's own Scribble support even when it allows it".
  - Its page has a "Use Scribble" switch that adds or removes the blockers. The app's own default is Scribble off so that Pencil writing stays ink.
  - It checks again two seconds after load because "WebKit can create its content view lazily".
  - It also hides the keyboard accessory bar by swapping the class of WebKit's content view (a runtime class swap, not a documented API).
- **Cost of this route:** both depend on WebKit's view structure (`WKContent…` subviews, an interaction WebKit installs). That can change in any iOS release.

## 2. Handwriting recognition a shell gets and a page does not

- **PencilKit `PKStrokeRecognizer`, new in iOS and iPadOS 27.** **Read at source.**
  - Page: https://developer.apple.com/documentation/pencilkit/pkstrokerecognizer. "An actor that recognizes handwriting and searches for text within a PencilKit drawing."
  - Availability: iOS and iPadOS 27.0+. iPadOS 27 was due 2026-09-14 (9to5Mac, 2026-09-09, https://9to5mac.com/2026/09/09/ipados-27-will-be-launched-on-september-14/; secondary, a news report of the date).
  - Methods: `init(preferredLanguages:)`, `updateDrawing(_:)`, `recognizedText(strokeIDs:) async -> String?`, `search(_:fullWordsOnly:caseMatchingOnly:)`, `indexableContent`, `static supportedLanguages`, `recognitionVersion`.
  - Article, "Recognizing handwriting and converting it to text" (https://developer.apple.com/documentation/pencilkit/recognizing-handwriting-and-converting-to-text): "uses an on-device engine to recognize handwriting directly from a PKDrawing, so recognition works offline and no handwriting data leaves the device." "Recognition works best when handwriting is scaled in points, as if drawn on standard US Letter or A4 paper." "The method returns the single most likely interpretation of the handwriting." "Check supportedLanguages before offering language options".
  - WWDC26 session 203, "Read between the strokes with PencilKit" (https://developer.apple.com/videos/play/wwdc2026/203): "As of iOS 27, PKStrokeRecognizer supports 29 languages." "Handwriting recognition in PencilKit runs entirely on device. The recognition model is offline and included with the operating system." The session blurb: "the same powerful technology behind Apple apps like Freeform and Notes". "Handwriting recognition in Simulator only supports languages that use Latin characters."
  - **Is Arabic supported? Not confirmed.** No Apple page I read names the 29. The doc and the session say to check `supportedLanguages` at run time.
    - A weak lead, an inference: Apple's own list for "Copy Handwriting as Text" and "Searchable Handwriting" in iPadOS includes Arabic (https://www.apple.com/ios/feature-availability/, read 2026-10-16). Those are Notes features.
    - The count does not match, so I cannot say PencilKit has the same list. The Copy Handwriting as Text list has about 17 languages, Scribble's list is longer, and PencilKit says 29.
    - Only a real iOS 27 iPad will answer it. The call is `PKStrokeRecognizer.supportedLanguages.contains(Locale.Language(identifier: "ar"))`.
  - It needs the ink as `PKDrawing` strokes. A web page's pointer strokes would have to be sent to native code and rebuilt as strokes. Apple's article "Importing Bézier path data into PencilKit" exists (listed on the PencilKit page, not fetched); how well a rebuilt stroke recognizes is unknown.
  - Before iOS 27 there is no public PencilKit text-recognition API. I found none in the PencilKit page's topics list.
- **A project using it (unverified code).** `Arush-Pimpalkar/cl_notebook` (0 stars, pushed 2026-07-04), `native/ios/HandwritingPlugin.swift`, https://github.com/Arush-Pimpalkar/cl_notebook/blob/HEAD/native/ios/HandwritingPlugin.swift. **Read at source.** A Capacitor plugin presents a native `PKCanvasView`, then calls `PKStrokeRecognizer` and returns `{text, pngBase64}`. Its own comment: "VERIFY the exact method name against the WWDC … sample code". It was written before the docs I read, so treat it as a sketch.
- **Vision `VNRecognizeTextRequest`** (https://developer.apple.com/documentation/vision/vnrecognizetextrequest). **Read at source.**
  - Availability: iOS 13+.
  - Properties: `recognitionLanguages`, `automaticallyDetectsLanguage`, `usesLanguageCorrection`, `supportedRecognitionLanguages()`, revisions 1 to 3.
  - Newer Swift form `RecognizeTextRequest`: iOS 18+ (https://developer.apple.com/documentation/vision/recognizetextrequest).
  - It reads images, so ink must be drawn to a bitmap first.
  - **Arabic: the doc does not list languages. One printed list (the best I found), secondary (a bug report repo, not Apple):** `missuo/macos27-vision-ocr-bug`, README, https://github.com/missuo/macos27-vision-ocr-bug/blob/9b3126eba01839f42527f38315f0ba27db9c6bf6/README.md. On macOS 27.2 beta, revision 3, "Supported languages (accurate)" includes `"ar-SA", "ars-SA"` (and 31 others). That is macOS, not iPadOS. Same engine family; iOS not proven.
  - Older evidence: a Sonoma (macOS 14) printed list had no Arabic, with the poster concluding "OCR of Arabic is not supported" (https://www.macscripter.net/t/image-png-to-text-through-applescript/74490/27, secondary, one user's machine). So Arabic arrived after iOS 17, in a version I could not pin down.
  - The same tools show Arabic listed in OCR apps, for example `amebalabs/TRex` `OCREngine.swift` (a code comment maps "ars-SA" to Arabic) and `mkyt/OCRmyPDF-AppleOCR`. Secondary.
  - It is built for printed text. Whether it reads Arabic handwriting well, nobody I found measured. One survey says the accurate path handles handwriting "for a subset of (primarily Latin-script) languages", flagged "unverified" (sanenotes, above).
- **`RecognizeDocumentsRequest`**, iOS 26+ (https://developer.apple.com/documentation/vision/recognizedocumentsrequest). **Read at source.**
  - Doc line: "scan an image of a document and provide information about its structure". It groups words, lines and paragraphs, and finds tables and lists.
  - It reads document images, not live ink. No handwriting or language claim on the page.
- **Handwriting to text on device in Arabic by a public Apple API: not shown.** The candidates are `PKStrokeRecognizer` (iOS 27, Arabic unconfirmed) and Vision (Arabic OCR on macOS 27, handwriting unproven). Scribble itself already converts Arabic into a text field (earlier note).
- **Google ML Kit Digital Ink Recognition** (https://developers.google.com/ml-kit/vision/digital-ink-recognition). **Read at source.**
  - "recognize handwritten text and classify gestures on a digital surface in hundreds of languages". "Supports 300+ languages and 25+ writing systems". "works fully offline and is supported on Android and iOS".
  - Model list (https://developers.google.com/ml-kit/vision/digital-ink-recognition/base-models): the Arabic row is "Arabic, Arabic script | ar | ar-x-gesture". Not marked experimental.
  - iOS page (https://developers.google.com/ml-kit/vision/digital-ink-recognition/ios): CocoaPods only (`GoogleMLKit/DigitalInkRecognition`, version 8.0.0). "ML Kit is supported in Xcode version 13.2.1 or greater." Language models download on demand; size not stated.
  - It "assumes that the writing area only contains a single line of text". Pre-context is up to 20 characters.
  - So it takes raw stroke points, so a web page's pointer strokes could feed it. It is the one route with Arabic ink confirmed in writing. It is Google's SDK in a shell, with the cost that brings (terms, a download, the single-line limit). I did not read ML Kit's terms.

## 3. Real GitHub projects that bridge the Pencil into a web view or a cross-platform shell

None is a writing app. Star counts and dates are from `gh api`, read 2026-10-16. All code was read at source.

| Project | Shell | What it bridges | Stars, last push |
|---|---|---|---|
| **Readest** `readest/readest` | Tauri 2, Next.js | Double tap and squeeze, to its page-turner | 25,309; pushed 2026-10-16 |
| `KyleMit/Splotch` | Capacitor 8 | Double tap | 8; pushed 2026-10-16 |
| `DoctorNurse/Lucid-Sentence` | Capacitor (plugin written, shell not yet built) | Tap, squeeze, hover, preferences | 2; pushed 2026-10-14 |
| `Outlain/inkflow` | Hand-written SwiftUI + WKWebView | Squeeze, hover point | 0; pushed 2026-04-04 |
| `myelin-notes/myelin` | Tauri 2 plugin | Tap and squeeze with hover location | 1; pushed 2026-10-15 |
| `laffan/tauri-pencil-tests` | Tauri 2 | Double tap, touch type | 0; pushed 2026-05-06 |
| `ghedo44/froglight-shipaton-2026` | Tauri 2 plugin | Double tap, squeeze, Scribble control | 0; pushed 2026-09-29 |
| `seastwood/reconnotes` | Capacitor | Pencil events, Scribble switch, Vision | 0; pushed 2026-10-16 |
| `stippi/tauri-plugin-canvas` | Tauri 2 | Native Metal ink layer over the web view | 0; pushed 2026-09-09 |
| `AkhiToprak/NoteMage` | React Native | Double tap and squeeze to a web canvas | 0; pushed 2026-07-07 |
| `filippofinke/flutter-apple-pencil` | Flutter | Tap, squeeze, hover data, preferences | 2 stars; last commit 2025-10-03 |
| `Code-Growers/apple_pencil_double_tap` | Flutter | Tap, squeeze | 9; last commit 2026-07-19 |
| `mym0404/react-native-pencil-kit` | React Native | A full PencilKit view only | 71; last commit 2025-10-11 |
| `mym0404/flutter-pencilkit` | Flutter | A full PencilKit view only | 57; last commit 2025-04-23 |

Details, one entry each. All **read at source** unless marked.

- **Readest.** https://github.com/readest/readest/blob/5173fac0c1745438095cbb34ad63e45429b04cfa/apps/readest-app/src-tauri/plugins/tauri-plugin-native-bridge/ios/Sources/NativeBridgePlugin.swift
  - The bridge: a `UIPencilInteraction` is added to the plugin's `WKWebView`. It handles the iOS 17.5 `didReceiveTap` and `didReceiveSqueeze`, with the older `pencilInteractionDidTap` for before 17.5.
  - It ignores the gesture if the writer's preferred action is `.ignore`. Squeeze is sent only on `.ended`.
  - Then `webView.evaluateJavaScript("window.onNativeKeyDown('PencilDoubleTap', 0)")`. The page treats the gesture as a keypress.
  - Its own README says it is on the App Store and TestFlight (README read, https://github.com/readest/readest/blob/main/README.md; I did not open the App Store listing itself). So a Tauri 2 shell with this bridge ships on the store.
  - The maintainers' repo note (https://github.com/readest/readest/blob/5173fac0c1745438095cbb34ad63e45429b04cfa/apps/readest-app/.claude/memory/apple-pencil-page-turner-5501.md; secondary: a project working note, not Apple): the work merged as PR #5511 on 2026-08-05. "`preferredTapAction`/`preferredSqueezeAction` are CLASS properties". "iOS Simulator cannot emulate pencil double tap/squeeze — device verification on iPad + Pencil Pro is PENDING after merge".
- **Splotch**, Capacitor 8. `ios/App/App/PencilEraserPlugin.swift` (https://github.com/KyleMit/Splotch/blob/ef3d1eb2070c1bd0dee620ed42a2b14201c2a9b4/ios/App/App/PencilEraserPlugin.swift) and ADR 0028 (https://github.com/KyleMit/Splotch/blob/ef3d1eb2070c1bd0dee620ed42a2b14201c2a9b4/docs/adrs/0028-apple-pencil-eraser-plugin.md).
  - A `CAPPlugin` that is also a `UIPencilInteractionDelegate`. It calls `notifyListeners("doubleTap", data: [:])`. The web side listens with `addListener`.
  - The ADR: "That gesture is delivered by UIKit's UIPencilInteraction and is not visible to the WKWebView — it never appears in PointerEvents, the `buttons` bitfield, or any web API… No installed @capacitor/* plugin exposes it."
  - The ADR's costs: "needs a fresh native build"; hand-edited `project.pbxproj`; "the real gesture can't be simulated by Playwright or Maestro, so it needs on-device verification"; the delegate is weak, so the view controller must hold the plugin.
  - Its static build (https://github.com/KyleMit/Splotch/blob/HEAD/docs/MOBILE/native.md) skips the service worker and mirrors storage to native Preferences, "restores any settings the WebView may have evicted".
- **Lucid Sentence.** https://github.com/DoctorNurse/Lucid-Sentence/blob/8006bd05454e5f20aafebf46a197b31bc9339d42/apps/mobile/plugins/pencil-interaction/README.md and `.../ios/Sources/PencilInteractionPlugin/PencilInteractionPlugin.swift`.
  - Event `{kind: tap|squeeze, phase, action, hover}`. It also returns the writer's preferences.
  - Honest status in its own file: "NOT compiled", written on Linux with no Xcode, and the Capacitor shell "does not exist yet".
  - Its TODO list is useful: does the event arrive while a text field has focus? Does `hoverPose.location` line up with CSS coordinates when the page is scrolled or pinch-zoomed? Does the system squeeze palette also appear?
- **Inkflow.** https://github.com/Outlain/inkflow/blob/043e7e2008b2c0081d66cb76b39ecb14148a6c64/ios-wrapper/InkflowPad/Sources/InkflowWebView.swift and `ios-wrapper/README.md`.
  - The whole shell is a SwiftUI app, a `WKWebView` subclass, one `UIPencilInteraction`, and a launch screen. The squeeze is handed to the page by `evaluateJavaScript`, calling `window.__inkflowDispatchPencilSqueeze({clientX, clientY, source})`.
  - A cost it found: without a valid launch screen, "iPadOS can run the app with compatibility-style sizing behavior" and the portrait page looked overzoomed. The fix is native: a `LaunchScreen.storyboard` and `UILaunchStoryboardName`.
- **Myelin** `plugins/tauri-plugin-pencil` (https://github.com/myelin-notes/myelin/blob/7cffa394f8b0ade782d932e6595d3910d0b7e827/src-tauri/plugins/tauri-plugin-pencil/ios/Sources/PencilPlugin.swift). It sends `{kind, action, x, y}` through Tauri's plugin `trigger`. It skips `.runSystemShortcut`, with the comment "the system's to run".
- **`laffan/tauri-pencil-tests`.** https://github.com/laffan/tauri-pencil-tests (README, `tauri-plugin-pencil/ios/Sources/PencilPlugin.swift`).
  - A bare Tauri 2 plugin: about 14 lines of Rust, a Swift `Plugin` subclass, `webview.addInteraction(UIPencilInteraction)`, `trigger("double-tap")`, and `addPluginListener("pencil", "double-tap", …)` in JS.
  - It notes "pencil events do **not** fire in the iOS Simulator" and needs a physical iPad.
- **`laffan/hush`** (stars not read; `gh` search by name returned nothing). `src/notebook/pencil-bridge.js`, https://github.com/laffan/hush/blob/a04746eebec61e535ee8f3d0c55a160694dbbcac/src/notebook/pencil-bridge.js.
  - A warning worth keeping: an earlier version added a passive `UIGestureRecognizer` to the web view's scroll view to read touch type. It "broke iPad drawing entirely (the scroll view gesture chain interfered with how the page received touches)". They moved to `UIPencilInteraction` only, which "sits on the webview itself, not the scrollView".
  - `PointerEvent.pointerType` already gives pen versus touch in the web view.
  - Note: `laffan/tauri-pencil-tests` still contains such a recognizer. The hush comment says that approach broke drawing in their later app.
- **`stippi/tauri-plugin-canvas`.** https://github.com/stippi/tauri-plugin-canvas (`ios/Sources/*.swift`). "Tauri 2.0 plugin to overlay a Metal view on top of the Tauri WebView on iOS and work with Apple Pencil".
  - A native layer takes Pencil strokes with coalesced touches and sets `cancelsTouchesInView = true` so the web view does not get the same stroke. Taps and two-finger gestures pass through to the page.
  - The pattern for a native ink layer over a web page. It would draw over text, not into it.
- **Froglight** and **ReconNotes**: see section 1 (Scribble). ReconNotes also registers a Vision `TextRecognition` plugin and says it "handles handwriting" (`recognitionLevel = .accurate`, `automaticallyDetectsLanguage` on iOS 16+).
- **NoteMage** (https://github.com/AkhiToprak/NoteMage/blob/HEAD/apps/mobile/plugins/assets/pencil-module/PencilInteractionModule.swift). A React Native `RCTEventEmitter` sends `pencilTap` to a WebView canvas. Its header: "Apple does not expose these gestures to web pages — neither Safari nor WKWebView fires anything for them".
- **Flutter.**
  - `flutter_apple_pencil` 1.0.0 (https://pub.dev/packages/flutter_apple_pencil): double tap and squeeze, with hover location, z-offset, angles and roll angle, plus preferences; 2 likes; "222 downloads" at read time; iOS 12.1+, squeeze needs 17.5 and a Pencil Pro. Source: https://github.com/filippofinke/flutter-apple-pencil.
  - `apple_pencil_double_tap` 1.0.2 (https://pub.dev/packages/apple_pencil_double_tap): 12 likes; both gestures. Source: https://github.com/Code-Growers/apple_pencil_double_tap.
- **React Native `react-native-pencil-kit`** (https://github.com/mym0404/react-native-pencil-kit, README): a full PencilKit canvas with tool picker, undo and redo, and save to a PNG or a data string. No double tap or squeeze. I found no RN package for those, only NoteMage's own module.
- **Expo:** searches for an Expo Pencil module returned nothing. The Expo hits in code search were custom modules inside apps (`nibnote`, `spray-editor-input`); I did not read them.
- **Capacitor:** no published Capacitor Pencil plugin found by repo search ("capacitor pencilkit", "capacitor apple pencil", "capacitor pencil" all returned `[]`). Every Capacitor case above is an app-local plugin. The Capacitor docs describe the local-plugin pattern (https://capacitorjs.com/docs/ios/custom-code, **read at source**): a `CAPPlugin` that conforms to `CAPBridgedPlugin`, registered in `capacitorDidLoad()` with `bridge?.registerPluginInstance(...)`.
- **Capacitor PencilKit plugins in apps:** `reis-mendelu/reis-extension` has `native/capacitor-pdf-ink` (https://github.com/reis-mendelu/reis-extension/blob/HEAD/native/capacitor-pdf-ink/README.md; 1 star, pushed 2026-10-15): a native `PDFView` with a `PKCanvasView` on each page, a binary plist for ink, never published as a package. `iljabauer/chatty-pencil-vercel` (0 stars, pushed 2025-12-22): a native full-screen `PKCanvasView` opened from the web app, returning a PNG.
- **Web apps with a native iPad wrapper that expose the Pencil: none found among the famous ones.**
  - Excalidraw: issue 10591 (closed 2026-01-03), https://github.com/excalidraw/excalidraw/issues/10591. A user's debug logger saw no browser event from a Pencil double tap (comment of 2026-09-10 on issue 7961, https://github.com/excalidraw/excalidraw/issues/7961). They say a native wrapper "could bridge that native event into JavaScript" but "outside the scope of the public website". Five related issues exist; I found no shipped Excalidraw native wrapper.
  - tldraw: one issue found (3824, "Apple Pencil undo/redo issue"); nothing on double tap or squeeze.
  - Obsidian: forum request "Expose Apple Pencil double-tap / native Pencil interactions to mobile plugins", posted 2026-09-25, one reply 2026-10-15, no staff reply (https://forum.obsidian.md/t/expose-apple-pencil-double-tap-native-pencil-interactions-to-mobile-plugins/118705, **read at source**). It says plugins "cannot directly access native iOS Pencil interactions such as UIPencilInteraction". So Obsidian does not expose double tap or squeeze to plugins.
  - Obsidian being Capacitor: only a forum user's claim, secondary. Obsidian's own mobile-development page (https://docs.obsidian.md/Plugins/Getting+started/Mobile+development, read at source) does not mention Capacitor. Not confirmed.
  - Notion, Craft, Muse: I did not look. No claim.

## 4. What the shell costs

- **Apple Developer Program: $99 per membership year** (https://developer.apple.com/programs/whats-included/, **read at source**). The page does not state the TestFlight tester limit. Guideline 2.2 (https://developer.apple.com/app-store/review/guidelines/, **read at source**): beta builds go through TestFlight, and "Significant updates to your beta build should be submitted to TestFlight App Review".
- **Guideline 4.2, at source:** "Your app should include features, content, and UI that elevate it beyond a repackaged website. If your app is not particularly useful, unique, or 'app-like,' it doesn't belong on the App Store."
- **How wrapped web apps pass, secondary** (community and vendors, several of whom sell wrapper services, so read as claims): the Apple forum thread https://developer.apple.com/forums/thread/806726, https://www.mobiloud.com/blog/app-store-review-guidelines-webview-wrapper. Reports: a shell passes when it adds real native features and fails when it is "only screen is a WKWebView pointing at a remote URL".
  - Here the native layer is real: Pencil gestures, haptics, Scribble control, ink. That is more than push or share, but how a reviewer sees it is a judgment, and I have no case for a writing app.
  - One blog advises adding fake features then removing them. That is deception; do not take it.
- **Updating the web code:**
  - Guideline 2.5.2 (**read at source**): apps may not "download, install, or execute code which introduces or changes features or functionality of the app".
  - The license agreement is what permits web code to load. Developer Program License Agreement 3.3.1(B) (https://developer.apple.com/support/terms/apple-developer-program-license-agreement/, **read at source**): "Interpreted code may be downloaded to an Application but only so long as such code: (a) does not change the primary purpose of the Application by providing features or functionality that are inconsistent with the intended and advertised purpose of the Application (b) does not bypass signing, sandbox, or other security features of the OS; and (c) for Applications distributed on the App Store, does not create a store or storefront for other Applications."
  - The web app loading from `app.katibstudio.com` would be the app's own code serving its advertised purpose. That reading is mine; I found no Apple statement about a shell that loads its own site.
  - Guideline 4.7 (at source) covers "HTML5 and JavaScript mini apps and mini games... plug-ins" that are "not embedded in the binary". 4.7.2: "Your app may not extend or expose native platform APIs or technologies to the software without prior permission from Apple." This is aimed at third-party mini apps, but a shell that gives a remote page Pencil, haptics and PencilKit calls sits next to that wording. Whether Apple applies 4.7 to an app's own site is **unknown**.
  - Capacitor's own docs (https://capacitorjs.com/docs/config, **read at source**): `server.url` "Load an external URL in the Web View"; "intended for use with live-reload servers"; "This is not intended for use in production." The documented path is a bundle inside the app (`webDir`), as Splotch does.
  - A bundled build means each web change that ships in the app needs a new App Store build, unless a live-update service is used (Capawesome's write-up, secondary: https://capawesome.io/blog/the-right-way-to-update-your-capacitor-app-remotely). Today the studio deploys from `main` in about two minutes.
- **Other guidelines that bite:**
  - 5.1.1(v) (at source): "If your app supports account creation, you must also offer account deletion within the app." The studio has accounts.
  - 4.8: login with a third-party service needs an equivalent option. I do not know which sign-in methods the studio uses, so I did not assess this.
- **Shell choices:**
  - **Hand-written WKWebView shell:** Inkflow is the smallest real one (SwiftUI, one `UIPencilInteraction`, a launch screen, `evaluateJavaScript`). No plugin framework; the studio writes the Swift and the bridge. Xcode only.
  - **Capacitor:** iOS 15+, Xcode 26+ (https://capacitorjs.com/docs/ios, **read at source**). The Capacitor docs list CocoaPods; they do not name Swift Package Manager there. Local plugins in Swift are the supported path. Plugin events through `notifyListeners`. Splotch's ADR lists the hand-edit costs.
  - **Tauri 2:** needs a Mac with full Xcode and Rust iOS targets (https://v2.tauri.app/start/prerequisites/, **read at source**). iOS plugins are a Swift `Plugin` subclass with `load(webview:)` and `trigger(...)`, and JS `addPluginListener` (https://v2.tauri.app/develop/plugins/develop-mobile/, **read at source**). Readest proves it ships. It adds a Rust toolchain the studio does not otherwise have.
  - Common to all: the Simulator cannot send Pencil gestures; only a real iPad with a Pencil tests them (Splotch, Readest, laffan).
- **App-bound domains and the service worker.**
  - WebKit's post (https://webkit.org/blog/10882/app-bound-domains/, **read at source**): up to 10 `WKAppBoundDomains`. Once the key is present, "JavaScript injection, custom style sheets, cookie manipulation, and message handler use is denied" unless the view sets `limitsNavigationsToAppBoundDomains`. That setting restores `evaluateJavaScript`, `addUserScript` and `window.webkit.messageHandlers`. It also limits navigation to the listed domains.
  - Service workers in a WKWebView need those domains (secondary: https://www.inappwebview.dev/docs/service-worker and a WebKit bug report https://bugs.webkit.org/show_bug.cgi?id=227531, a search summary). A reported limit of 3 service workers, and intermittent failures on iOS 15. Not re-checked on current iOS.
  - The studio is a vite-plugin-pwa app. A shell would have to bundle or list the domain, and decide whether to keep the service worker (Splotch drops it in the native build).
- **Local data.** Capacitor's storage guide (https://capacitorjs.com/docs/guides/storage, **read at source**): local storage "must be considered transient" and "the OS will reclaim local storage from Web Views if a device is running low on space". It names native Preferences for small data.
  - **My inference, not a source:** the shell's web view has its own IndexedDB, separate from Safari's. A writer's existing local projects in Safari would not be in the app. The studio is local-first, so this needs a design before a shell.
  - Splotch mirrors its settings to native storage to cope. For whole projects that is a larger job than for settings.
- **Does a Home Screen PWA get the Pencil APIs? No.** I found no source saying otherwise. A Home Screen web app runs in WebKit like Safari, and the earlier note found no `UIPencilInteraction` in WebKit's content view. That is the earlier note's source read plus my reasoning; I did not find a page that states it for PWAs. Obsidian's forum request and the Excalidraw debug log (above) agree for the browser case.
- **Apple Pencil in Safari, forum:** thread 760238 asks about Pencil Pro events in Mobile Safari; the search showed no answer (not opened).

## 5. Beyond public APIs

- **Guideline 2.5.1 (at source):** "Apps may only use public APIs". DPLA 3.3.1(A) (at source): "Applications may only use Documented APIs in the manner prescribed by Apple and must not use or call any private APIs." So private Pencil classes cannot ship on the App Store.
- **What exists privately.** GitHub holds runtime header dumps (class lists, no logic):
  - `_UIPencilEvent`: https://github.com/qingralf/iOS18-Runtime-Headers/blob/HEAD/PrivateFrameworks/UIKitCore.framework/_UIPencilEvent.h. It shows a `UINotificationFeedbackGenerator` for the double tap and `_normalizedForceVelocity`.
  - `_UIPencilPreferences`: https://github.com/MTACS/iOS-17-Runtime-Headers/blob/HEAD/PrivateFrameworks/UIKitCore.framework/_UIPencilPreferences.h. It shows `hasUsedPassivePencil`, `hasSeenPencilPairingUI`, `preferredTapAction`, `prefersPencilOnlyDrawing`.
  - `_UIPencilHoverState` and `_UIPencilInteractionTap` exist in a restore dump (`EthanArbuckle/iPhone17-1_18.2_22C152_Restore`).
  - Read at source, but they are names only. The public API already covers each field I saw.
- **Pencil battery: no public API found.** Apple Developer Forums thread 49240 (https://developer.apple.com/forums/thread/49240, read at source; from 2016) has only user replies about the Batteries widget; no API. A Pythonista forum answer (https://omz-software.com/forum/archive/6466_how-to-check-battery-apple-pencil-status-by-pythonista.html, secondary) says the poster found none. I found no GitHub project that reads Pencil battery (`gh search repos "apple pencil battery"` returned nothing).
- **Pencil Pro gyroscope:** the public route is `rollAngle` (above). Apple's docs do not describe raw gyroscope data. A secondary survey says roll is "initially estimated and refined over Bluetooth" with an estimate-update callback (sanenotes, above; "(unverified)" class). I found no project reading the raw sensor.
- **Not found:** no project that ships private Pencil APIs on the store.

## What changes for the studio, in short (my reading, for the owner to weigh)

- The Pencil double tap and squeeze can reach the page through about 60 lines of Swift in a Capacitor, Tauri or hand-written shell, as several real projects do. All of them are drawing or reading apps. Each one skips the user's preferred action when it is `ignore`.
- The studio's own new-for-writers use is not covered by any precedent I found. The nearest are Readest (squeeze and double tap as page turn keys) and Lucid Sentence (an uncompiled bridge for a word processor's ink).
- Three open facts only a real iOS 27 iPad can settle: whether `PKStrokeRecognizer.supportedLanguages` has Arabic, whether `hoverPose.location` matches the page's `clientX` and `clientY`, and whether the Scribble switch works on a ProseMirror page.
- Items I set aside as outside the question: Apple Intelligence and Foundation Models (a secondary survey lists them), Find My, and Home Screen web app features other than Pencil.
- No record line in the repo was changed or found to disagree. The 2026-10-09 note's §5 verdict (squeeze and double tap are left out by the platform) still holds.

## 10. Unorthodox pen use over text: Sonnet 5.5 pass, kept whole

Sonnet 5.5

# Unorthodox pen use over text: discovery pass, 2026-10-16

I wrote no files in the repo, committed nothing and built nothing. I read `CLAUDE.md`, the two named research notes and `research/INDEX.md` first. I did not repeat what the Pencil note and the delivery-marks note already hold. Where this pass adds to them or disagrees with them, that is in Part 6.

**How to read the status tags.** Every entry carries the URL and the date read, 2026-10-16.
- "read at source" means I fetched the page or file itself. For web pages the fetch tool paraphrases through a small model, so these are paraphrases, not verbatim. Four papers were read as extracted PDF text, which is verbatim: Hover Widgets, Pen Rolling, Pressure Widgets and Thumb + Pen. GitHub files were read through `gh api`, also verbatim.
- "secondary (why)" means I got it from a search summary, a patent, or a page that gave only part. The reason is stated each time.

**Walls and tool limits.**
- Medium returned 403, so the Ink & Switch Dossier essay was not read. Its design comes through the Obsidian plugin that copies it.
- Eurographics pages returned 403.
- The Goodnotes Notion page came back empty.
- The ACM Digital Library was not reached.
- The Xerox PARC Goldberg and Goodisman report is a scanned image with no text layer.
- `gh search repos` returned empty for most multi-word queries, so GitHub coverage comes from short queries plus code search.

---

## Part 1. Research

The first group is Hinckley and Microsoft Research.

- **Pen + Touch = New Tools** (UIST 2010, Hinckley and seven co-authors).
  - The pen writes, touch manipulates, and both together make new tools. Touch selects objects and switches the pen's mode. Holding touch binds the two inputs into one gesture.
  - Copy: the pen drags off a held photo, and the system makes a copy where the pen lands.
  - Slice: the pen crosses a held photo in a freeform path, and the system splits it in two.
  - Staple: the pen taps one of the held photos, and the system fastens all the selected photos together.
  - https://www.microsoft.com/en-us/research/publication/pen-touch-new-tools/ · 2026-10-16 · read at source. The author list and page range (27 to 36) come from a search summary, secondary.
- **Sensing Techniques for Tablet+Stylus Interaction** (UIST 2014, best paper).
  - The tablet senses whether the pen is held in a writing grip or tucked between the fingers.
  - It tells touches from the non-pen hand from touches by the pen hand, because the pen hand's touches move the stylus. It also senses which hand holds the tablet and how the screen sits relative to the pen.
  - It ignores accidental touches while you write. With the pen tucked, a pinch brings up a magnifier.
  - https://www.microsoft.com/en-us/research/publication/sensing-techniques-for-tabletstylus-interaction/ · 2026-10-16 · read at source (abstract page).
- **WritLarge** (CHI 2017, Xia, Hinckley, Pahud, Tu, Buxton).
  - The off hand frames a region with thumb and forefinger. This is the "Zoom-Catcher", a pinch that is both zoom and selection. The pen then acts on that region.
  - The frame works like a see-through palette that sets the scope, filters input and shows commands that fit.
  - Other abilities named on the page: recognise only the selected ink and keep its place and baseline, arrange a selection into a grid, and rewind a selected part of the canvas in time.
  - Runs on an 84-inch Surface Hub.
  - https://www.microsoft.com/en-us/research/project/writlarge/ · 2026-10-16 · read at source.
- **Thumb + Pen Interaction on Tablets** (CHI 2017, Pfeuffer, Hinckley, Pahud, Buxton).
  - Hinckley is second author, not first. The thumb of the hand that holds the tablet touches the screen indirectly. It changes how the pen's actions are read. It also holds spring-loaded modes while the pen works on the canvas. Alternatively the pen points at an object and the thumb adjusts its parameters.
  - It draws on marking menus, spring-loaded modes and indirect input.
  - https://microsoft.com/en-us/research/wp-content/uploads/2017/04/Thumb-Plus-Pen-CHI-2017.pdf · 2026-10-16 · read at source (PDF text). I read the abstract and introduction only.
- **Pre-Touch Sensing** (phone, finger rather than pen).
  - A self-capacitance screen senses fingers hovering above the phone and the grip on its edges. The UI fades in to suit the hand's approach, before contact.
  - The approach path tells a rough tap from a careful one. A thumb on an icon plus a second finger hovering opens a context menu.
  - https://www.microsoft.com/en-us/research/publication/pre-touch-sensing-for-mobile-interaction/ · 2026-10-16 · read at source. The page I read did not show venue or year.
- **Grips and Gestures on a Multi-Touch Pen** (CHI 2011, Song, Benko, Guimbretière, Izadi, Cao, Hinckley).
  - A touch strip on the pen barrel takes swipe and double-tap from the finger holding the pen, whatever the grip or roll.
  - The pen senses grips (tripod, relaxed tripod, sketch, wrap) and switches mode.
  - Swipe and double-tap beat barrel buttons once reach time was counted.
  - https://www.microsoft.com/en-us/research/?p=161211 · 2026-10-16 · secondary (search summary only).
- **Conté** (UIST 2011).
  - A crayon-shaped device. Which corner, edge or end touches the glass changes the mode. It can be tucked in the palm while the same hand touches.
  - https://dumas.ccsd.cnrs.fr/LIFL/inria-00637134 · 2026-10-16 · secondary (search summary only).
- **Informal Information Gathering Techniques for Active Reading** (CHI 2012, Hinckley, Bi, Pahud, Buxton).
  - Pen and touch used to clip and collect passages while reading.
  - Search for the paper returned only citations. The Microsoft page returned 404. Secondary, and I do not know its technique list.
- **Scriboli, delimiters for selection-action pen gesture phrases** (CHI 2005, Hinckley, Baudisch, Ramos, Guimbretière).
  - The pen lassos the objects, closes the lasso with a small loop (the "pigtail"), and then draws a marking-menu stroke. Object, then verb, in one stroke.
  - Three other delimiters were tested: a box handle at the end of the lasso, a pause (timeout), and a button. The pigtail was argued best.
  - https://www.microsoft.com/en-us/research/?p=315245 · 2026-10-16 · read at source. A Microsoft patent (US7454717B2) covers it, listed as expired, secondary.
- **Hover Widgets** (CHI 2006, Grossman, Hinckley, Baudisch, Agrawala, Balakrishnan).
  - A short path drawn with the pen above the glass fades in an invisible widget. The first example is a backwards "L" that opens a marking menu. Putting the pen down on the widget's end runs it.
  - It builds a command layer that is separate from the ink layer. It was faster than a traditional command technique and reduced errors from split attention.
  - The paper says the tracking state is rarely used for anything but cursor feedback.
  - https://www.dgp.toronto.edu/public_user/ravin/papers/chi2006_hoverwidgets.pdf · 2026-10-16 · read at source (PDF text; abstract and introduction).
- **Pressure Widgets** (CHI 2004, Ramos, Boulos, Balakrishnan).
  - A stylus reports 1024 pressure levels. Four ways to confirm a pressure choice were tested: barrel-button click, dwell, quick release (lift fast), and a stroke.
  - Quick release was fastest and dwell made the fewest errors. With visual feedback about 6 levels could be told apart reliably. Without feedback people "fished around".
  - Concept sketches: Rotating Expanding Pie, Bullseye, TLSlider, Pressure Grid and Pressure Marking Menu.
  - https://hci.rwth-aachen.de/materials/conferences/CHI2004/1p487.pdf · 2026-10-16 · read at source (PDF text).
- **Pressure Marks** (CHI 2007) and **Zliding** (UIST 2005, "Fluid Zooming and Sliding for High Precision Parameter Manipulation").
  - Pressure Marks joins selection and action in one pen stroke by varying pressure. Zliding uses pressure to zoom while sliding.
  - https://www.dgp.toronto.edu/~bonzo/docs/p1375-ramos.pdf and https://unpaywall.org/10.1145%2F2556288.2557260 · 2026-10-16 · secondary (search summaries give title and pages only).
- **Tilt Menu** (CHI 2008, Feng Tian and co-authors).
  - You choose a command or parameter by tilting the pen while the tip keeps drawing. It beat a tool palette and matched Toolglass.
  - https://ir.iscas.ac.cn/handle/311060/3029 · 2026-10-16 · secondary. The Stony Brook PDF I fetched under this name turned out to be a different paper, the CHI 2011 study of tilt pointing, so I did not read Tilt Menu itself.
  - Read at source in that other paper: nothing used (the fetch gave only the header).
- **An Exploration of Pen Rolling** (UIST 2008, Bi, Moscovich, Ramos, Balakrishnan, Hinckley).
  - Rolling the pen around its long axis. Roll counts as accidental if speed is within ±30 degrees a second, or angle within ±10 degrees. That covered 98.1% of ordinary writing and drawing. Intended rolls fall outside both. Usable range ±90 degrees. Lifting the tip ends the roll interaction.
  - Examples built: rotate a puzzle piece while the tip moves it, animate a graphic, zoom a map, scroll a document (clockwise scrolls down), edit a curve with roll plus pressure plus position, and pick a tool by roll angle in four 45-degree bands (eraser, brush, pen, flood-fill).
  - https://www.dgp.toronto.edu/~ravin/papers/uist2008_penroll.pdf · 2026-10-16 · read at source (PDF text).
- **Marking menus** (Kurtenbach and Buxton, CHI 1993).
  - Hold the pen for about a third of a second and a radial menu appears. Draw the mark at once and the menu never shows. The same movement serves both, so novices learn by using.
  - The mark was about 3.5 times faster than the menu in an earlier study. Under 10% errors for 4 items four levels deep, and for 8 items two levels deep.
  - https://www.billbuxton.com/MMExpert.html · 2026-10-16 · read at source.
- **GEdit** (Kurtenbach and Buxton, UIST 1991).
  - Delete: one horizontal stroke through an object. Move a group: circle it and extend the line to the target. Copy: the move mark with a small "C" at its end. Hold still after the mark and the objects stick to the cursor so you can place them.
  - It is a shapes editor, not a text editor.
  - https://www.billbuxton.com/GEdit.html · 2026-10-16 · read at source.
- **Gesture Search** (Yang Li, UIST 2010).
  - You sketch letters on a phone and the system finds contacts, apps and music. It shipped publicly. The abstract does not say how sloppy strokes are matched.
  - https://research.google/pubs/gesture-search-a-tool-for-fast-mobile-data-access/ · 2026-10-16 · read at source (abstract only).
- **The $-family of gesture recognizers** (Wobbrock).
  - $1 (2007, JavaScript and C#, New BSD licence) recognises one-stroke gestures from one template each. $N and $P recognise multi-stroke gestures; $P ignores stroke order and direction. $Q is about 142 times faster than $P.
  - The $1 demo's 16 templates are: triangle, x, rectangle, circle, check, caret, zig-zag, arrow, left and right square bracket, v, delete, left and right curly brace, star, pigtail.
  - https://depts.washington.edu/acelab/proj/dollar/index.html · 2026-10-16 · read at source. The $P year is from the page's own related-publication list, not tied to the recognizer on the page.
- **Stylus User Interfaces for Manipulating Text** (Goldberg and Goodisman, UIST 1991, Xerox PARC).
  - The PARC report says its editor goes beyond gesture editors by leaving the markup visible. A related MIT thesis by Goodisman discusses "markup editing".
  - https://ftp.mirrorservice.org/sites/www.bitsavers.org/pdf/xerox/parc/techReports/CSL-91-9_Stylus_User_Interfaces_for_Manipulating_Text.pdf · 2026-10-16 · secondary (the PDF is a scan with no text; the point comes from a search summary).
- **Visual Similarity of Pen Gestures** (Long and others, CHI 2000).
  - Notes that pen gestures for editing text and drawings were modelled on copy-editing marks.
  - https://www.researchgate.net/publication/221517414_Visual_similarity_of_pen_gestures · 2026-10-16 · secondary (search summary).
- **US patent 5347295**, "Control of a computer through a position-sensed stylus".
  - A capital "P" drawn over a word lists similarly spelled alternatives.
  - https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/5347295 · 2026-10-16 · secondary (patent text seen only in a summary).
- **Pen-based organising on a whiteboard / implicit structure** (Moran, Chiu, van Melle, UIST 1997; the 1995 CHI paper adds Kurtenbach).
  - Xerox PARC's Tivoli on the LiveBoard. The system temporarily perceives lists, text, tables and outlines in freehand ink. You can shrink, rearrange, split and merge freeform enclosures.
  - https://chunk.cc.gatech.edu/AY2013/cs4470_fall/readings/moran-tivoli.pdf · 2026-10-16 · secondary (search summary; I could not confirm the course PDF is the published version).
- **Proofreading with a pen**
  - **PaperProof** (ETH Zurich, CHI 2008 Interactivity and CoPADD 2007).
    - A digital pen on a printout. Marks are applied to the digital document.
    - Insert: an inverted caret, then write the new text. Delete: a horizontal line. Replace: a line, then the new text. Move: bracket the content, then draw an upward vertical line at the new place. Annotate: bracket the sentence or paragraph, then write.
    - It keeps a logical map between paper and digital elements, so marks stay linked if the digital file changes in parallel.
    - https://beatsigner.com/paperproof.html · 2026-10-16 · read at source.
  - **Automatic Interpretation of Proofreading Sketches** (2006) and **Using Sketches to Edit Electronic Documents** (2003), both Eurographics.
    - The 2006 system turns proofreader gestures and handwritten words into edit actions (replace, insert, delete). It works on screen and on Anoto paper. It is not limited to a fixed gesture set.
    - https://diglib.eg.org/items/df8a2b06-a3ba-45f6-90eb-809da2d640c7 and https://diglib.eg.org/items/967acc9e-9029-48a7-aa63-5a27ea7b8fab · 2026-10-16 · secondary (both returned 403; search summary only).
  - **CaliEdit** (PalmOS text editor).
    - Its designers first surveyed which correction symbols people commonly use. Search summary only; no URL kept, so treat it as a lead.
  - **PapierCraft** (TOCHI).
    - Pen gestures on printouts tag, copy or link content, and results sync to the digital document.
    - https://hci.ucsd.edu/hollan/Pubs/tochi-papiercraft.pdf · 2026-10-16 · secondary (the fetch timed out; search summary).
- **Ink that follows its text**
  - **Reflowing Digital Ink Annotations** (Bargeron and Moscovich, CHI 2003).
    - Strokes are grouped and classified (underline, highlight, margin bracket, circle, marginalia, callout or connector). Each is anchored to its context and moved when the layout changes. It does this without handwriting recognition.
    - Golovchinsky and Denoue (UIST 2002) are cited as the earlier simple attempt.
    - https://patents.google.com/patent/US8250463 · 2026-10-16 · secondary (the patent family describes the paper; the paper itself was not reached). Page range differs between sources (385-393 or 385-392).
  - XLibris (Golovchinsky): I found nothing at all.
- **Active Reading** (Tashman and Edwards, LiquidText, CHI 2011).
  - Only titles and the lawyer-workflow framing came back. https://sites.cc.gatech.edu/fac/keith/pubs/chi2011-active-reading.pdf · 2026-10-16 · secondary (not opened).
- **Audio indexed by ink**
  - **Filochat** (Whittaker, Hyland, Wiley, CHI 1994): handwritten notes on a tablet linked to a recorded conversation.
  - **Dynomite** (Wilcox, Schilit, Sawhney, CHI 1997): ink tagged with properties like "To Do". Audio recorded all the time and synced to ink, but only highlighted portions kept for good.
  - **Marquee** (Weber and Poon, CHI 1994): real-time video logging with pen strokes; "time zone" lines tie all notes in the zone to one video time.
  - **Audio Notebook** (Stifelman, MIT): a paper notebook on a digitiser; writing and page turns index the audio.
  - https://www.media.mit.edu/speech/papers/1996/stifelman_CHI96_audio_notebook.pdf and https://chi1997.acm.org/proceedings/paper/ldw.html · 2026-10-16 · secondary (search summaries; not opened).
- **Time-correlated ink** (Microsoft patent US 2018/0107371).
  - Ink drawn during playback is time-stamped and shows again when playback reaches that point. https://patents.justia.com/patent/20180107371 · 2026-10-16 · secondary (patent snippet). It covers ink replayed with the media, not tap-ink-to-seek.
- **Calliphony** (SSW 2007) and **DrawSpeech** (arXiv 2501.04256).
  - Calliphony: you draw an intonation contour on a graphics tablet while hearing the speech change. It is a hand-tuning tool for an existing voice.
  - DrawSpeech turns a rough pitch and energy sketch into synthesised speech with a diffusion model. That is AI generation and sits outside the studio's line. Kept only so it is not re-found.
  - https://www.isca-archive.org/ssw_2007/beux07_ssw.html · https://arxiv.org/pdf/2501.04256 · 2026-10-16 · secondary (search summaries).

Not found or not searched: SketchEdit, Freestyle, Xerox PARC "paper-like interfaces" as a named paper, TextLets, eye plus pen, Zliding's abstract. A search for 2020 to 2024 CHI and UIST text-editing-with-pen papers returned only older work. The nearest recent item is AnnotateGPT (CHI '26), in Part 3.

---

## Part 2. Apps

- **MyScript Nebo / MyScript Notes.**
  - Scratch out or strike through a word deletes it. An upward line joins (words, lines, paragraphs). A downward line breaks (inside a word, between words, at a line end for a new paragraph). Underline and strike-through actions can be changed in settings. Framing text highlights it. Double-tap empty space adds an object. Double-tap handwriting in documents converts it. Lasso selects. Tap empty space to type.
  - I found no "decorate" gesture and no "ink to diagram" gesture on the pages I could read.
  - Break and join do not work on handwriting that stays ink in Notes and PDFs. Gestures cannot be turned off (search summary).
  - https://help.myscript.com/notes/edit-content/pen-gestures-and-interactions/ · 2026-10-16 · read at source.
  - Arabic: a search summary said MyScript Notes does not handle right-to-left scripts, and the SDK does list Arabic. The two FAQ pages I fetched say nothing about Arabic. https://help.myscript.com/notes/frequently-asked-questions · 2026-10-16 · the Notes claim is unverified at source. The SDK list is secondary (developer.myscript.com, search summary).
- **LiquidText.**
  - Pinch collapses a document around search hits and highlights. Drawing a line between two things makes a live "ink link" that follows them and fades when they are far apart. Each end has a button that jumps to the other. Drawing a large shape around content makes a freeform excerpt in the workspace. Excerpts stay linked to their source. Pinch is in the Basic tier, ink links in Pro.
  - https://www.liquidtext.net/pricing-features · https://www.lawnext.com/2017/03/app-may-forever-change-read-legal-documents.html · 2026-10-16 · secondary (search summaries of vendor pages and a 2017 article). The vendor's features page I fetched did not carry the pinch or link text.
- **MarginNote 3.**
  - With "Mindmap Gesture" on, circle handwriting and tap "Create Node". The Pencil also excerpts text and links notes. Handwriting on mind maps needs Apple's PencilKit.
  - https://forum.marginnote.com/t/marginnote-3-7-quick-guide/4252 · 2026-10-16 · secondary (search summary).
- **Notability.**
  - Record audio while you write. Later, press Play, take the Hand tool and tap a word, sketch or photo to hear what was said when it was written. Notes added during playback sync to that point too. Speeds 0.7 to 2x, 10-second skips, clip trim and split.
  - https://support.gingerlabs.com/hc/en-us/articles/206060617-Recording-and-Playing-Audio · 2026-10-16 · read at source.
- **Livescribe smartpen.**
  - Tap the pen on linked ink. The app jumps to that note and plays the audio from that moment. The Livescribe 3 records on the phone; older pens had a microphone.
  - https://livescribe.helpscoutdocs.com/article/837-83252-livescribe-recording-pausing-stopping-and-playing-audio · 2026-10-16 · read at source.
- **Goodnotes.**
  - Scribble to erase: a tight zigzag or back-and-forth lines over strokes erases them. Circle to lasso: draw a closed circle, lift, then long-press the stroke until it turns dotted. "Draw and hold" makes perfect shapes (named in the marketplace tips only).
  - https://support.goodnotes.com/hc/en-us/articles/7443556793103-Select-content-with-the-Circle-to-Lasso-pen-gesture · 2026-10-16 · secondary (search summary; the Notion gestures page came back empty).
- **Procreate QuickShape.**
  - Draw and hold at the end of the stroke. After a moment it snaps to a line, arc, polyline, ellipse, triangle or quadrilateral. A second finger while holding makes it exact (square, circle, equilateral). Keep holding and drag to scale and rotate; a second finger while dragging rotates in 15-degree steps. On release an Edit Shape button appears.
  - https://help.procreate.com/procreate/handbook/guides/quickshape · 2026-10-16 · read at source.
- **Procreate and the Pencil.**
  - Pressure drives size or opacity. Tilt can drive brush attributes. Hover shows a brush cursor (iPadOS 16.1 and later, 2nd generation or Pro). Double-tap switches tool and eraser. Squeeze (Pencil Pro) can trigger QuickShape, QuickMenu, Layer Select or Eyedropper. Barrel roll can set shape orientation, colour or size, and rotate liquify tools.
  - https://help.procreate.com/procreate/handbook/interface-gestures/pencil · 2026-10-16 · read at source.
- **Apple Notes (iPadOS 18).**
  - Scratch out handwriting to delete it. Smart Script lets handwritten editing be as flexible as typed: add space, paste typed text in your own hand, and refine handwriting live. Math Notes shows the answer when you write an equals sign.
  - https://www.apple.com/newsroom/2024/09/ipados-18-is-now-available-taking-ipad-to-the-next-level · 2026-10-16 · read at source. The "grab and hold a word to make space" detail is from a search summary, secondary.
- **OneNote and Office ink.**
  - Lasso ink, then Ink to Text, Shape or Math. Ink to Shape and Ink to Math are Windows; Ink Replay plays strokes back in their drawn order (Windows only, Microsoft 365).
  - https://support.microsoft.com/help/d865a2ea-9b2d-4738-afe7-157ce309721a · https://support.microsoft.com/en-US/OneNote/onenote-help-and-learning/ink-replay · 2026-10-16 · secondary (search summaries). One early review says deleted strokes do not show in the replay.
- **Word's Ink Editor** is in the Pencil note, §7. New from the page: draw over a highlight again to remove it; up-and-down squiggles delete larger sections; Track Changes can record Ink Editor edits. https://support.microsoft.com/en-us/office/edit-your-document-with-natural-gestures-7edbcf8e-0004-484d-9b62-501a31c23ee9 · 2026-10-16 · read at source.
- **Concepts.**
  - With a Pencil, set the finger action to Select, so the finger selects and the Pencil keeps its tool. Tap-hold then drag lassos strokes. The Gestures tab offers twelve actions per gesture. Pencil double-tap is set under stylus settings. I found no hold-to-shape or squeeze mention.
  - https://concepts.app/manual/selection · https://concepts.app/manual/settings · 2026-10-16 · secondary (search summary).
- **Muse (Ink & Switch).**
  - Pen tilt is a mode. In the writing grip (pen high) it inks anywhere. In a low-angle grip it moves a card (middle), resizes it (corner), makes a nested board (drag from the board edge), deletes a card (flick it off the edge) and makes an excerpt (drag across a PDF; if the drag starts on text it saves text, not a bitmap).
  - A finger resting on a card during a low-angle drag copies it. A finger held down while writing switches the pen to erase, and the eraser grows with pen pressure. Pinch zooms and snaps to the nearest stable zoom level. Tapping a black dot on an excerpt jumps to its source.
  - https://www.inkandswitch.com/muse/ · 2026-10-16 · read at source.
- **Inkbase (Ink & Switch).**
  - Ink is live. A check mark inside a box marks the box. A habit-tracker day mark extends a streak. Drawing a triangle makes a derivative operator that plots its result. Lasso with two fingers held down selects strokes. Typed properties make ink reactive. Handwritten annotations stay as plain ink.
  - https://www.inkandswitch.com/inkbase/ · 2026-10-16 · read at source.
- **Crosscut and Untangle (Ink & Switch).**
  - Crosscut: snap points by dragging one near another. Yellow "meta ink" lines drive the black ink's values. Untangle: drawing an arrow from a symbol to a box puts the symbol in the box, and an unsatisfiable rule turns red while the solver shows a partial answer.
  - https://www.inkandswitch.com/crosscut/ · https://www.inkandswitch.com/untangle/ · 2026-10-16 · read at source. Neither touches text.
- **Ink Away (KOReader plugin).**
  - Hold the pen still at the end of a stroke and a rough line, box, ellipse or triangle snaps clean; writing is left alone. Ink on EPUB, MOBI and PDF follows its words when you change the font size. Palm rejection and pressure on supported readers. Lasso then Convert to text (English letters and digits only).
  - https://github.com/EmirErtorer/ink-away.koplugin · 2026-10-16 · read at source (README).
- **Kindle Scribe, Active Canvas.**
  - Writing in the text opens a box that pushes the text aside. Notes stay tied to their passage when the font changes. An "Extended Margin" mode adds side space. The box can be resized but not moved.
  - https://www.techradar.com/tablets/ereaders/amazons-finally-nailed-scribbling-in-the-margins-with-the-kindle-scribes-new-active-canvas-feature · 2026-10-16 · secondary (the TechRadar fetch returned only navigation; this is from other review summaries).
- **Scriptation (actors' and script supervisors' PDF app).**
  - Toolbar tools: text highlight, underline, squiggle, strikethrough, text note (keyboard, Scribble or voice), collapsible note, ink, freeform highlighter, arrow, line, rectangle, ellipse, image, recorded sound clip, timecode stamp, stamps, saved annotations, eraser, selection tool, and a Pencil on/off switch.
  - https://help.scriptation.com/en/article/an-overview-of-the-annotation-toolbar-6jmhwg/ · 2026-10-16 · read at source. The page names no Pencil gesture beyond on/off.
  - Industry Pro: Rehearse (pick a character and the app skips that character's lines so you say them), Record (self-tape), Saved Voices, auto-highlight of a character's name or dialogue or both, and a blackout option that hides the character's dialogue for off-book work. I did not find scene looping.
  - https://help.scriptation.com/en/article/what-is-scriptation-industry-pro-1jfjecg/ · 2026-10-16 · read at source.
  - Pencil settings: double-tap and squeeze default to swapping to the eraser, a common cause of accidental erasing. https://help.scriptation.com/en/article/using-the-apple-pencil-on-ipad-vao8kb · 2026-10-16 · secondary (the page itself confirmed only pressure and palm rejection; the squeeze detail is from a search summary).
  - Joke alts live in a separate file ("Candy Bag", "Boneyard") or a Joke Alts layer, kept out of the production script. https://scriptation.com/blog/how-to-write-joke-alts-tv-and-film/ · 2026-10-16 · read at source.
- **Final Draft, Highland, WriterDuet, Craft, Adobe Fresco, Freeform, Rehearsal Pro.**
  - I found no confirmed Pencil act for any of them. A reseller claims Final Draft Go supports Pencil annotation; I could not confirm it.
- **Line-learning apps** (Linus, Line Learner and Teleprompter, HitCue, Sotto Voce's Rehearsal).
  - Hide your lines or show only first letters; reveal one line at a time; loop a section. Rehearsal lets you highlight lines with a finger. No Pencil mention.
  - https://apps.apple.com/us/app/linus-learn-lines-self-tape/id6742599484 · 2026-10-16 · secondary (App Store summaries).
- **Teleprompter apps with a Pencil.**
  - None found. Teleprompter for iPad and iPhone saves segments with a duration and says if you are ahead or behind. https://apps.apple.com/us/app/id1458812786 · 2026-10-16 · secondary (search summary).
- **Descript.**
  - Deleting text removes the same span of media. "Ignore" strikes text through but keeps it in the script. "Restore removed media" brings a cut back. Cut-and-paste moves the media with its text. "Remove from transcript" hides text but keeps media. Bulk removal of filler words and shortening of word gaps.
  - https://help.descript.com/getting-started/edit-like-a-doc · 2026-10-16 · read at source.
- **Premiere text-based editing.**
  - Delete transcript text and the timeline range goes, with a ripple. Pauses can be shown in the text with their length and removed together. https://blog.frame.io/2023/10/16/premiere-pro-text-based-editing/ · 2026-10-16 · secondary (search summary).
- **Avid ScriptSync.**
  - You attach each take to the script lines it covers, drawing a line down those lines with a thumbnail on top. Then the software lines up the words to the audio. Click any line and hear that line in every take. A digital lined script. A University of Texas guide mentions a "ScriptSync AI" version.
  - https://cloud.wikis.utexas.edu/wiki/spaces/comm/pages/33425026/AVID+-+How+to+use+ScriptSync · 2026-10-16 · secondary (search summary).
- **Simon Says**: nothing found about paper edits or timeline export.
- **Digital Paper Edit** (BBC News Labs project by pietrop).
  - An open-source paper-edit tool for documentary transcripts. 13 stars, last push 2021-06-25. https://github.com/pietrop/digital-paper-edit-client · 2026-10-16 · read at source (repository details only; I did not read its feature list).

---

## Part 3. GitHub

Stars and last push are as of 2026-10-16.

- **tenenmatt/obsidian-glyphs**: 0 stars, pushed 2026-10-13. https://github.com/tenenmatt/obsidian-glyphs · read at source (README and SPEC.md in full). The closest match to this pass's brief.
  - A pen-only command vocabulary in a web view on iPad. A lasso selects. An X deletes the card under it. A closed shape over empty space makes a card. A line between two cards connects them. A caret copies. A "V" pastes (the shapes follow Ink & Switch's Dossier and the app Allume). A pen tap selects. Fingers keep doing what they did.
  - A recogniser reads each stroke the moment the pen lifts. Straightness at least 0.85 means a line. A closed loop means lasso or square, by corner count. Otherwise the $P recogniser (a TypeScript port) is compared with the author's own recorded templates for x, caret and v, each with its own distance limit. It takes about 3 ms a stroke. Tuned on recorded Pencil strokes, tested leave-one-out.
  - A pen contact of at most 250 ms and under 24 px across is a tap, not a glyph. A flash notice names each command as it runs; a cheatsheet lists every glyph; every destructive command can be undone.
  - Platform facts it records, as the author's own claims from an M5 iPad Pro: Scribble in the editor "will fight the plugin", so it offers a toggle "glyph mode". iPadOS WebKit fires pointer events and touch events for one contact, and `preventDefault()` on pointerdown does not cancel the matching touchstart. Stylus touches are tagged `touch.touchType === "stylus"`. Squeeze, double-tap and barrel roll "aren't exposed" to the web view.
  - Its v2 plan for the text editor: strike-through deletes, lasso selects text, caret places the cursor. It lists caret versus caret-as-copy as an open conflict.
- **inkandswitch/wrapper**: 61 stars, pushed 2026-08-05. https://github.com/inkandswitch/wrapper · read at source (README).
  - States that on iPad "you can't get simultaneous input from fingers and Apple Pencil in the browser". The workaround is a small native iPad app with a full-screen web view. It captures all touch and Pencil events in Swift and passes them to `window.wrapperEvents(...)`, with Pencil at 240 Hz, fingers at 120 Hz, and some events marked as predictions. Latency 50 to 70 ms, about the same as browser pointer events.
  - Limits listed: no `alert`, clipboard or download until you add them in Swift; web view capped at 60 Hz; Pencil input sometimes drops or sticks, maybe from palm rejection.
  - The same group's gestures note says the prototype is a TypeScript web app in a Swift iOS app, and that each touch is tied to a gesture instance so pencil and fingers overlap. https://www.inkandswitch.com/ink/notes/phase-2-gestures/ · 2026-10-16 · read at source.
- **Native shells that forward Pencil double-tap and squeeze to a web page** (the platform wall in the Pencil note §5, crossed from the native side):
  - **readest/readest**: 25,313 stars, pushed 2026-10-16. Source of `NativeBridgePlugin.swift` read at source: https://github.com/readest/readest. A `UIPencilInteraction` delegate forwards double-tap and squeeze (iPadOS 17.5 and later) to the page as "native page-turner keys" `PencilDoubleTap` and `PencilSqueeze`, and honours the user's system setting if it is "ignore". It exists because of issue 5501 (closed), "FR: support Apple Pencil (Pro)". An e-book reader whose squeeze turns the page.
  - **KyleMit/Splotch**: 8 stars, pushed 2026-10-16. https://github.com/KyleMit/Splotch · read at source (ADR 0028). A Capacitor plugin that listens for double-tap and fires an event to the web layer. The ADR states double-tap "never appears in PointerEvents". It needs a fresh native build, and the delegate is held weakly so the view controller must keep the plugin alive. It adds a settings toggle only after the first double-tap proves a Pencil exists.
  - **laffan/tauri-pencil-tests**: 0 stars, pushed 2026-05-06. https://github.com/laffan/tauri-pencil-tests · read at source (README). A Tauri 2 iOS demo that attaches `UIPencilInteraction` plus a passive touch-type recogniser, shows "pencil" or "finger" on each touch, and toggles a mode on double-tap. Pencil events do not fire in the Simulator.
  - **DoctorNurse/Lucid-Sentence**: 2 stars, pushed 2026-10-14. https://github.com/DoctorNurse/Lucid-Sentence · read at source (plugin README). A word processor for .docx. Its Capacitor plugin README says it is "boilerplate, not compiled" (written on Linux with no Xcode). It lists an event with kind tap or squeeze, phase, the user's chosen action, and a hover position on iPadOS 17.5 and later. It is a design on paper, not proof.
- **mgHurryo/obsidian-apple-pencil-ability**: 0 stars, pushed 2026-09-04. https://github.com/mgHurryo/obsidian-apple-pencil-ability · read at source (README). A probe plugin that logs which pointer fields the web view gives (pressure, tilt, altitude, azimuth, twist, coalesced and predicted events, hover enter and leave, sampling rate, latency) and exports JSON.
- **MarsLuay/handwriting-natively** (Obsidian): 8 stars, pushed 2026-10-16. https://github.com/MarsLuay/handwriting-natively · read at source (README). Stylus writes on PDFs, images and Markdown reading view. One-finger double-tap switches eraser and the previous tool. Has a laser-pointer tool. Source and Live Preview keep native typing and selection.
- **EmirErtorer/ink-away.koplugin**: 76 stars, pushed 2026-10-16. See Part 2.
- **adamwulf/loose-leaf**: 672 stars, pushed 2023-08-12. https://github.com/adamwulf/loose-leaf · read at source (README). iPad notes app with gestures for organising pages into documents, duplicating pages and scraps, scissors that cut imported images, and ruler lines. Ink sticks to imported images.
- **shuding/apple-pencil-safari-api-test**: 514 stars, pushed 2022-02-12. https://github.com/shuding/apple-pencil-safari-api-test · read at source (README). A table of what Safari gave on iOS 9 and iOS 13: force, radius, touchType, altitudeAngle, azimuthAngle.
- **tldraw/tldraw**: 50,953 stars, pushed 2026-10-16. https://github.com/tldraw/tldraw · read at source (docs file `pen-mode.mdx`). Pen mode turns on when a `pointerType: 'pen'` pointer touches a touch screen, and it then drops all pointer events from touch and mouse on the canvas. A pen on a desktop graphics tablet does not turn it on. The rest of the UI still takes finger taps. An "Exit pen mode" button is the only way out, because a finger on the canvas is ignored. Session state, not synced.
- **excalidraw/excalidraw**: 133,969 stars, pushed 2026-10-15. https://github.com/excalidraw/excalidraw · read at source for existence only: code search shows a `PenModeButton.tsx` and `penMode` state. I did not read how it works.
- **perfect-freehand**: 5,759 stars, pushed 2026-04-13. https://github.com/steveruizok/perfect-freehand · read at source (repository details only): pressure-sensitive freehand lines.
- **$1 recogniser ports**: chrismiles/CMUnistrokeGestureRecognizer (648 stars, last push 2014); nok/onedollar-unistroke-recognizer (100); nok/onedollar-unistroke-coffee (61); adil192/one_dollar_unistroke_recognizer (11, pushed 2026-08-13); Civing-Coding/Unistroke-Recognizer-Ts (3). Repository details only, read at source; I did not test any.
- **inkandswitch/interactive-shape-recognition**: 19 stars, 2023. A shape-recognition implementation (Jorge and Fonseca method). https://github.com/inkandswitch/interactive-shape-recognition · read at source (details only).
- **MyScript/MyScriptJS** (355 stars) and its text and math web siblings: last push 2021-01-04. https://github.com/MyScript/MyScriptJS · repository details only; old.
- **vialab/AnnotateGPT**: 3 stars, pushed 2026-05-28, CHI '26. https://github.com/vialab/AnnotateGPT · read at source (README). Pen annotations on essays are classified by an AI agent and used to steer AI feedback. Outside the no-AI rule; the note that pen annotations can be "subtle interaction" is the only reusable line.

**Negative results from GitHub.**
- No open-source ProseMirror, CodeMirror, TipTap or Lexical project using a pen for gestures turned up. Searches for "stylus prosemirror" and "pen gestures contenteditable" were empty or returned unrelated hits. The only text-editor pen work found sits in Obsidian plugins (CodeMirror 6) and the glyphs plugin's unbuilt v2.
- Code search for `pointerType === 'pen'` with `tiltX` or `altitudeAngle` was mostly drawing engines (PixiJS and similar), not text.
- I found no GitHub project that uses tilt, twist or pressure to change something other than a drawn line. The Pen Rolling and tilt papers are the only sources for those uses.

---

## Part 4. Paper practice

**Lined script (script supervisor).** This is the strongest candidate in the pass. What the sources agree on, and where they differ:
- It is a copy of the shooting script with a vertical line down the page for each camera setup. Each line shows where that setup starts and stops, with a short shot description and whether the dialogue was on camera. The editor reads it to see which setups cover which lines.
  - https://en.wikipedia.org/wiki/Script_supervisor · 2026-10-16 · read at source.
  - https://studiobinder.com/blog/how-to-line-a-film-script · 2026-10-16 · read at source.
- The straight line means the material was on screen. A squiggly line stands in for the straight one when the dialogue is off screen. The shot number from the slate is the most important label. The label may also carry shot type, number of takes and the subject's name. The takes the director likes are circled.
  - https://studiobinder.com/blog/how-to-line-a-film-script · read at source.
- **The sources disagree on the off-screen mark.** Celtx says a wavy line is "off-screen, partially covered, or blocked" material, such as muffled audio or a hidden prop. Creative Cow, through a search summary, says the squiggle is dialogue heard while the speaker is off camera. StudioBinder's shot-list article does not use a squiggle at all. It uses hash marks: angled parallel strokes drawn across a shot line where the dialogue is off screen. A tidy check: with hash marks, all dialogue must be on screen on at least one setup.
  - https://blog.celtx.com/?p=15369 · 2026-10-16 · read at source.
  - https://www.studiobinder.com/blog/lined-script-shot-list/ · 2026-10-16 · read at source.
  - https://creativecow.net/?p=1203980 · 2026-10-16 · secondary (search summary only).
- **Scriptation, a working digital version** (iPad, iPhone, Mac; Industry Pro). It reads scene headings and character names and draws "tramlines" with one Generate tap. Per scene you set a slate name or number, up to 26 cameras each with a colour, and toggle each character: on is a straight line (on camera), off is a squiggle (off camera). The toolbar has three line styles: Straight, Squiggle, Dirty. Tap a line to rename, duplicate, delete, lock, recolour or change type. A Split Line tool lets each half have its own style. Lines sit on their own layer and carry over to a revised draft (Note Transfer). Several supervisors can line one script and merge.
  - https://help.scriptation.com/en/article/how-do-i-use-lining-tools-pzb2l3/ · read at source.
  - https://scriptation.com/features/lining-script-supervisors/ · read at source.
  - https://help.scriptation.com/en/category/lining-6jpqdi · read at source.
  - "Dirty" is named but not defined on the pages I read.
- Celtx also describes: one column per take labelled like 3A, 3B; the first take of a new setup circled; margin symbols for props (circle), movement (triangle) and wardrobe (square); improvised lines marked by a line through the nearest scripted line plus "(imp)". Wikipedia and StudioBinder describe it differently (one line per setup, circled takes are the director's picks), so treat Celtx's column and margin-symbol scheme as one writer's practice, not the standard. https://blog.celtx.com/?p=15369 · read at source.
- The facing page (left of the script page) holds take details, continuity, timing and performance notes. Takes are rated no good, hold or print. https://howtofilmschool.com/dictionary/lined-script/ · 2026-10-16 · read at source.
- I could not source "NG", "WT", "wild line" or "MOS" meanings from a script-supervision text (search found none). A search summary of an O'Reilly excerpt of *Beyond Continuity* mentions wildtrack, wild picture and owed-list tallies. https://oreilly.com/library/view/beyond-continuity/9780240814896/013_9780240814902_chapter5.html · 2026-10-16 · secondary (the page returned 403).

**Voice-over copy marks.**
- Peter Drew: an upward angled arrow over a word or syllable is a rising inflection, a downward arrow a falling one. An underscore marks stress, and more underscores mean more stress (stress can come from pitch as well as volume). One small slash is a breathing point. One larger slash is a pause for pacing. Two or more slashes are a long pause for effect. A letter in a circle (H happier, C calmer) marks a change of attitude. Squares, circles, squiggles, dots and brackets are left for your own marks. https://www.peterdrewvo.com/voice-over-articles/take-your-copy-to-the-woodshed · 2026-10-16 · read at source.
- Crash Symphony: add commas where you pause and breathe, underline a word that needs extra emphasis (a brand name), circle a word you may mispronounce and check it with the client. https://www.crashsymphony.com.au/voice-over-sydney-marking-the-script/ · 2026-10-16 · read at source.
- NPR Training: the page timed out. Secondary: a search summary says marking helps radio delivery. Both pages say to use a pencil and mark sparingly.

**Actors.**
- A beat is a single moment of change in a scene, and beats are usually not printed in the script. Handouts use a slash at the beat. Objectives go in the left margin, subtext in the right, blocking at the start of lines. Action notes use "I want" plus a verb. Pencil is advised because notes change in rehearsal.
  - https://www.backstage.com/magazine/article/what-are-beats-in-acting-76101/ · https://www.slideshare.net/slideshow/script-annotation/2576248 · 2026-10-16 · secondary (search summaries only; the pages were not opened).
- Verse: a double vertical bar marks a caesura (a pause inside the line). Scansion marks stressed and unstressed syllables and foot divisions. How you scan depends on how you mean to speak the line. https://masterclass.com/articles/what-is-scansion-in-poetry · https://www.princeton.edu/~danson/Lit131/HANDBOOK/Bverse.htm · 2026-10-16 · secondary (search summary).

**Proofreading marks.**
- ISO 5776 was rewritten in 2016 (the 1983 edition was short). It now covers alphabetic scripts and Chinese and Japanese, and Korean was added in 2022. The marks are meant to be clear and quick to reproduce, and "words, abbreviations, and contractions" are not used as marginal marks. They are printed in red. **Arabic is not in the list the ISO committee names.** https://committee.iso.org/sites/tc130/home/resources/articles/content-left-area/previous-articles/proof-reading-symbols.html · 2026-10-16 · read at source.
- BS 5261 (1976, current edition 2005): each correction gets one mark in the text, where it applies, and one in the margin, with the instruction. Only a summary of the mathematical part was reached. The CIEP sells the marks guide. https://ciep.uk/resource/bsi-proof-correction-marks.html · 2026-10-16 · read at source (it holds no list).
- The mark list from Wikipedia: dele, pilcrow for a new paragraph, pilcrow with "no" to run on, caret for insert, hash for insert space, close-up, transpose ("tr"), stet (a dotted underline plus "stet" in the margin), and the Chicago short forms. Manuscript underlines: single straight is italic, wavy is bold, double straight is small caps, triple is capitals. Wikipedia says the page is incomplete and has no Arabic or right-to-left variants. https://en.wikipedia.org/wiki/List_of_proofreader%27s_marks · 2026-10-16 · read at source.
- **Arabic proofreading marks.** Five searches (Arabic and English, press, publishing and typesetting terms) found no table of Arabic proof-correction symbols and no statement on whether the Latin marks are mirrored for right-to-left. Negative result. The only related point: the standards' design principle that marks carry no words, so they work across languages. The W3C Arabic layout requirements and Wikipedia's bidirectional-text page were returned but I did not read them.

**Teleprompter practice.**
- Write a labelled stop cue ("PROMPTER STOP") and rehearse it with the operator. Mark page ends with three slashes for a paper backup. An operator sets the pace and the reader follows. One caution: too many stage directions clutter the screen. https://broadcastbeat.com/news/mastering-the-teleprompter · https://www.throughlinegroup.com/2017/01/16/four-tips-when-speaking-from-a-teleprompter/ · 2026-10-16 · secondary (search summaries; pages not opened). I found nothing on how news operators hand-mark copy.

**Comedy writers.**
- At a table read, a check mark goes beside each joke that gets a laugh, and many writers vary its size to show how big or long the laugh was. Most pages end up with at least one check. https://janeespenson.com/122006/czech-marx · 2026-10-16 · read at source.
- Alternate jokes live in a separate file, not in the script. https://scriptation.com/blog/how-to-write-joke-alts-tv-and-film/ · read at source.

**Documentary paper edit.**
- Print the transcript, mark selects by hand or colour by theme, speaker or quality (no standard colour scheme), then copy each pick with file name, timecode, speaker and quote into one selects document and order it. Trint puts a timecode above each highlight.
- https://reduct.video/blog/paper-edits-for-documentary-filmmakers · https://info.trint.com/knowledge/highlighting-transcripts-trint-help-center · 2026-10-16 · secondary (search summaries).

I did not search for storyboard thumbnails in script margins or directors' shooting-script marks beyond the lined script.

---

## Part 5. What I noticed across the sources

This is my reading of the evidence, not a conclusion for the studio to follow.
- **Tilt as a mode is the one pen signal other apps use.** Muse uses pen height (high writing grip, low "manipulate" grip). The Pen Rolling paper gives thresholds for telling deliberate roll from accidental. The Pencil note says a page gets `altitudeAngle`, `tiltX` and `tiltY`, and roll only as `twist`.
- **The $1 template set overlaps proofreading marks and script marks.** Its caret, check, zig-zag, delete, brackets and pigtail are shapes already used to insert, keep, strike, span and delete. The proofreader's "dele" is a looped tail. The glyphs plugin and PaperProof both use caret for insert, line for delete and brackets to bound a span.
- **Hold at the end of a stroke** is a shipped idea in Procreate, Goodnotes ("draw and hold") and Ink Away. In Scriboli, a pause is one of four delimiters and the pigtail beat it.
- **Ink tied to time** exists in Notability, Livescribe, Filochat, Dynomite, Marquee and the Microsoft patent.
- **Text as the handle for media** (Descript, Premiere, ScriptSync) turns a delete into a cut and keeps a "strike but keep" state (Descript's Ignore).
- **Ink that follows its text** exists (Ink Away, Kindle Scribe, Bargeron and Moscovich), with the studio's own quote-and-context anchoring already fitting that shape.
- **Marks with intensity**: stress by multiple underscores, laugh checks sized by the laugh, pause by one, larger or several slashes, Pressure Widgets' 6 usable pressure levels.
- **One pen in the hand, one finger beside it** is the repeated pattern (Pen + Touch, Thumb + Pen, WritLarge, Muse, Inkbase). Ink & Switch say the iPad browser cannot deliver this simultaneously.
- **A plain web page sees neither squeeze nor double-tap, and a thin native shell can.** Five repositories do it.

## Part 6. Where this pass adds to or disagrees with the earlier notes

- `apple-pencil-and-hardware-gestures.md` §5 says squeeze and double-tap are "left out by the platform". That holds for a plain web page. A native shell around the web view forwards them (Readest, Splotch, tauri-pencil-tests; Lucid-Sentence is unbuilt). Whether the studio ships such a shell is not my call.
- Same note §4 lists pointer fields. Ink & Switch's wrapper README says simultaneous finger and Pencil input does not work in the iPad browser. I could not confirm that in WebKit's bug tracker. Related open or fixed bugs: https://bugs.webkit.org/show_bug.cgi?id=217430 ("pointer events not fired after a touch", status NEW) and https://developer.apple.com/forums/thread/662874 (missing PointerEvents with Scribble, fixed). Search summaries only, secondary.
- Same note §6 says Scribble can stand in a plain-web editor's way. The glyphs plugin's spec says the same and adds a switch for it.
- Same note §3 hints the pen stays inside the editable boxes. Readest's source notes WebKit suppresses DOM `touchmove` and `touchend` near native selection handles (iPadOS 27), a trap for any pen drag that starts on selected text.
- `broadcast-rundowns-status-and-delivery-marks.md` §3 says no source separates breath from pause. Peter Drew does: a small slash for a breath, a larger one for a pacing pause, two or more for a long pause. His page also adds pitch arrows, circled attitude letters, circled hard words and levels of underline, none of which that note covers. One source, so it softens the finding, not reverses it.
- Same note's "underline for emphasis" is confirmed by Drew, who adds degrees of stress by more underscores.

## Part 7. Not reached, unverified, or set aside

- Not reached: Hinckley's CHI 2012 active-reading paper, XLibris, SketchEdit, Freestyle, TextLets, eye plus pen, the Dossier essay, Goodnotes' own gesture page, the Tilt Menu PDF, ISO 5776 and BS 5261 text (paywalled), any Arabic proofreading table.
- Unverified at source: MyScript Notes' lack of Arabic (search summary only), Concepts' pen gestures beyond selection, NPR's marking advice, the Celtx column and margin-symbol scheme as industry practice.
- Out of bounds under the no-AI rule, kept so they are not re-found: AnnotateGPT, DrawSpeech, Scriptation's Analyze and AI Voices, ScriptSync AI.
- I read no repository file other than the four named records. I wrote no report files. I used the scratchpad only for extracted PDF text.
