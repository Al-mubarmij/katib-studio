# A project's instruments on a phone: records, frames, counts and acts on a selection

**Provenance:** Opus 5.5 · subagent · 2026-09-26

Gathered for the phone design pass of 2026-09-26 (area B, a project's own screens: the deliverables, Packaging, Hand off, the Brief, Materials, the properties and shelf sheets, Cuts, version history, the Campaign's instruments). The plan is in the session's scratchpad, `phone-plan-B-the-project-views.md`, and enters the record only through an ADR. It adds to `mobile-instruments-evidence-2026-09-25/` and `reference/patterns/a-table-or-grid-on-a-phone.md`; it does not repeat them. Each entry says how it was read.

## 1. Several candidates for one slot, with a preview: Google Ads' phone app

- Google Ads Help, "Create and edit responsive search ads" in the Google Ads mobile app (https://support.google.com/google-ads/answer/9438230), read 2026-09-26 through a fetch's summary. The "Edit ad" page lists "Final URL", "Display path", "Headlines" and "Descriptions"; a headline is added at the section "+ Add headline" and confirmed "with the checkmark icon"; "+ Add description" likewise; "a preview icon" "shows potential ads built using your assets"; a trash icon, then "Remove" in a confirmation; "Save" ends the edit. Headlines 3 to 15, descriptions 2 to 4.
- Verdict: on a phone, candidates for one slot are a group of fields ended by an add row, and the preview is one tap away rather than beside the fields. **Confirmed** (first party, summarised).

## 2. Going through writing checks one at a time: Google Docs for Android

- Google Docs Editors Help 57859, Android tab (https://support.google.com/docs/answer/57859), read 2026-09-26 through a fetch's summary: "Spelling suggestions will show at the bottom"; "To use a suggested spelling, tap Change"; "To ignore a suggestion, tap Ignore"; "tap More... and then Change all"; "tap More... and then Ignore all". The page names no next or previous arrows.
- Verdict: a phone puts one finding at a time at the foot of the document, the words in view above it, with its acts and a More for the whole-document acts. How it moves to the next finding is not stated. **Confirmed**, with that gap.

## 3. Adding one of a list of languages: iPhone's own settings

- iPhone User Guide, "Change the language and region on iPhone" (https://support.apple.com/guide/iphone/change-the-language-and-region-iphce20717a3/ios), read 2026-09-26 through a search result's summary: "Go to Settings > General > Language & Region, then tap Add Language, and select a language."
- Verdict: the languages in use are a list, and the act that adds one is a row at its end that opens the list of the rest. **Confirmed** (first party, summarised; the page itself not opened).

## 4. A reader's marks behind an icon at the top: Kindle on iPhone

- TechWiser, "How to View Kindle Highlights on iPhone, Android, Online, or PC" (https://techwiser.com/how-to-view-kindle-highlights-on-iphone-android-online-or-pc/), read 2026-09-26 through a search result's summary (secondary): "Tap anywhere on the screen, then tap on the "Notes" icon at the top. You'll see all the highlights you've made in that book. Tap on a highlight to go to that page."
- Verdict: a reading screen keeps its marks off the page, in a list behind a top-bar icon, each mark a way back to its place. **Secondary only**; Amazon's own help was not reached.

## 5. Controls from the HIG, read for this pass

All from https://developer.apple.com/design/human-interface-guidelines/ (JSON sources under https://developer.apple.com/tutorials/data/design/human-interface-guidelines/), read 2026-09-26.
- Segmented controls: "Consider a segmented control to switch between closely related subviews." "Consider using a segmented control to help people switch views in a toolbar or inspector pane." "Aim for … no more than about five segments on iPhone."
- Toggles: "Use the switch toggle style only in a list row." "Outside of a list, use a button that behaves like a toggle, not a switch."
- Steppers: "A stepper sits next to a field that displays its current value, because the stepper itself doesn't display a value." "Make the value that a stepper affects obvious."
- Text views: a text view is for text "that's long, editable".
- Lists and tables (from Pass A's saved copy): "People appreciate being able to reorder a list, even if they can't add or remove items. In iOS and iPadOS, people must enter an edit mode before they can select table items."
- Verdict: a sheet's kinds of content on a segmented control; a yes-or-no as a switch in its row; a whole number beside a stepper; order by drag in edit mode. **Confirmed.**

## 6. A field's label and help: Material 3

- Material 3, Text fields (https://m3.material.io/components/text-fields/guidelines), read 2026-09-26: "Text fields with adjacent labels"; "Label text should always be visible"; supporting text "can be either persistently visible or visible only on focus"; "multi-line text fields grow to accommodate multiple lines of text"; a counter where there is a limit, under the field.
- Verdict: labels above full-width fields, and a field's help shown only while it has focus, so no explanation stands on the screen. The studio's own count (`CharacterCount.tsx`, GOV.UK's component) already sits under the field, Material's place. **Confirmed.**

## 7. The keyboard's height

- Apple Developer Forums, thread 798087 (https://developer.apple.com/forums/thread/798087), read 2026-09-26: an iPhone 11 on an iOS 26 beta reports the system keyboard at 346pt with the suggestion bar and 301pt without it (a 45pt bar).
- Verdict: the 336px the PH-2 builder used for an iPhone 13 (`phone-keyboard-findings.md` §1) is the right order. No first-party page gives a keyboard's height. **Observed**, developer report.

## 8. Sharing after work that takes time

- MDN, Navigator.share (not re-read in this pass): the call needs transient user activation. A folder made asynchronously after a tap may no longer have it.
- Verdict: a device check, not a finding. **Not confirmed here.**
