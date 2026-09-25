# Every colour pair Katib Studio draws, in both themes, against WCAG 2.2

**Provenance:** Opus 5.5 · subagent · 2026-09-25

Written for the main session, from the brief `contrast-brief-2026-09-25.md`. Read-only on the repository: no file in the checkout was changed. The scripts, the raw results and a copy of every web page used sit beside this file in `contrast/`.

## The short answer

- **Paper (light) fails 46 of 159 required pairs. Ink (dark) fails 41 of 159.** Of those, 4 in Paper and 6 in Ink are combinations only a writer can make (a Text colour word inside a highlight of the same colour). The studio's own failures are 42 in Paper and 35 in Ink. The hand-off page fails 6 of 20 (all six highlights).
- **The dark highlight fails.** All six Ink washes sit at 2.60 to 2.68:1 against the manuscript. SC 1.4.11 asks 3:1. The guard lets them through because its floor is 2.4:1 (`colorContrast.test.ts:429`), not the 2.6:1 the token comment says, and not 3:1.
- **The light highlight fails too.** Paper's six washes sit at 1.15 to 1.64:1. The guard exempts Paper on purpose, on the grounds that chroma carries a light highlight. WCAG's formula measures luminance only and makes no such exception. Every light-mode precedent measured fails the same way (Notion 1.10–1.15:1, Word's yellow 1.04:1 on this cream).
- **Text on every surface passes** in both themes: all three ink roles, the accent as text, status words, badges, toasts, the writer's Text colours. The focus ring passes everywhere (4.60:1 at its lowest). The underline marks (source link, on-screen text and quote card, shot row, keep as-is) all pass as lines.
- **The rest of the failures are things a person must see that are drawn too faint:** field edges and wells (1.03–1.56:1), Paper's control border (2.51–2.62:1, although `base.css:73-78` says it meets 3:1), the selected tree row and the menu cursor row (1.10–1.34:1), pressed buttons, the find matches, the comment anchor, the text selection, version-history additions, and text dimmed by opacity (focus mode 2.02 / 2.66:1).
- **What the precedents do for a highlight in dark mode.** Two camps. Notion, Word and Outlook, VS Code's default themes, Obsidian and Material 3's containers darken the highlight and keep the text light. Every one of them measures under 3:1 against its own page, or leaves its text under 4.5:1. VS Code's High Contrast theme, Material 2's "on" colours, Material 3's primary role and Apple's system colours keep the fill bright and put dark text on it. Only the second camp meets both numbers. Apple Notes tints the text and the fill together.
- **Two published six-colour sets meet both floors in the dark theme** (tables in §3): Apple's increased-contrast (light) system colours with white text (3.16–3.63:1 against the card, 4.54–5.21:1 for the text), or Apple's dark-appearance system colours with black or the studio's own dark ink (4.54–11.66:1 and 5.21–14.87:1). No published set keeps today's body ink `#ECEDF0` and meets both: that window is 0.1412–0.1493 in luminance, and one published colour sits in it (VS Code's `#006BBD`, one hue only).

The worst five, by how far each falls short of what it needs:

| # | Theme | Pair | Ratio | Needs |
|---|---|---|---|---|
| 1 | Paper | Thread filter: the other sections, at 20% opacity, on the manuscript | 1.52 | 4.5 |
| 2 | Ink | Library search well (sunken) on the page | 1.03 | 3 |
| 3 | Paper | Inspector note field (page colour) inside the dock | 1.04 | 3 |
| 4 | Paper | Craft and note fields (page colour) on the card | 1.07 | 3 |
| 5 | Ink | Inspector note field (page colour) inside the dock | 1.07 | 3 |

For the highlight the owner reported: Ink purple 2.68, teal 2.67, yellow 2.66, red 2.62, blue 2.61, green 2.60 (all need 3).

## How this was measured

- **The cascade.** `measure.mjs` reads `packages/ui/src/tokens/warraq.css` and then `packages/ui/src/base.css` in source order, the way the browser does, and keeps one token map per theme. The app only ever stamps `paper` or `ink` on `<html>`: `index.html:14-22` and `preferences.ts` `resolveTheme()` turn "system" into one of the two before first paint. The `@media (prefers-color-scheme: dark) [data-theme='auto']` block in `warraq.css:312-367` is therefore never reached. It is still measured, as a third theme, in Appendix B.
- **What sits on what.** Translucent colours (the Paper washes, `color-mix(… transparent)`, the `rgb(… / a)` lines, opacity dims) are composited over the surface they really sit on, channel by channel on the encoded sRGB values, which is what browsers do. `color-mix(in oklab, …)` tints are mixed in Oklab with Björn Ottosson's matrices, the same maths the guard uses. Results agree with the guard and with `base.css`'s own quoted ratios (for example Paper faint ink 5.14 on the page, 5.51 on the card, 4.61 on the accent tint).
- **The formula.** WCAG 2.2's relative luminance and contrast ratio. WCAG 2.2 gives the 0.04045 threshold and notes that the older 0.03928 makes no practical difference; for 8-bit colours the two give identical results.
- **Which criterion.** SC 1.4.3 (4.5:1) for text. None of the text measured here is large text: the reading size is 18px at weight 400 and the chrome is 11–16px; large text starts at 24px, or 18.66px bold. Page titles (22px semibold) may count as large; they pass 4.5:1 anyway. SC 1.4.11 (3:1) for a highlight, a mark, a focus ring, a state indicator, and a field's edge or fill when that is the only thing that shows where the field is. SC 1.4.1 (colour is not the only sign) is covered in §1.3.
- **What the standard exempts, and this audit does not count as a failure.** Disabled controls (SC 1.4.3 and 1.4.11 exempt inactive components). Hover treatments (W3C's Understanding 1.4.11 calls them supplemental). A button or chip edge where the words on it already identify it. Decorative separators and the dock seam. These rows are in the table, marked "exempt" or "not required", with the ratio.
- **Following the brief.** The brief reads a highlight as information a person must see, so 1.4.11 applies. W3C's Understanding page for 1.4.11 says nothing about text highlights either way. That reading is applied to both themes alike.

## 1. Every pair

### 1.1 The table

Each pair is listed twice, Paper row first, then Ink. Ratios are to two decimals. "Where" names the file and line that draws the pair. Result values:

- **pass** or **FAIL** against the criterion named in the row. "FAIL (writer combo)" is a pairing only a writer can make: a Text colour word inside a highlight of the same colour.
- **exempt**: the standard does not ask for contrast here (a disabled control, a hover, a button whose words identify it, a decoration). The ratio is still shown.
- **note** or **not required**: measured for the record, such as a resolved comment's trace, a swatch chip that carries its name, or a separator.

The teleprompter's reading stages do not follow the app theme, so their three pairs read the same in both rows. The hand-off page is light only, so its rows sit in their own group at the end.


#### Text on surfaces

| Theme | What | Foreground | Background | Ratio | Criterion | Result | Where |
|---|---|---|---|---|---|---|---|
| paper | ink-primary on page | #1C1B1A | #F6F3EC | 15.52 | 1.4.3 (4.5:1) | pass | type.css .w-value/.w-prose/.w-row-title; canvas .pc-para; controls.css .ed-input |
| ink | ink-primary on page | #ECEDF0 | #101114 | 16.13 | 1.4.3 (4.5:1) | pass | type.css .w-value/.w-prose/.w-row-title; canvas .pc-para; controls.css .ed-input |
| paper | ink-primary on card (the manuscript) | #1C1B1A | #FDFBF6 | 16.63 | 1.4.3 (4.5:1) | pass | type.css .w-value/.w-prose/.w-row-title; canvas .pc-para; controls.css .ed-input |
| ink | ink-primary on card (the manuscript) | #ECEDF0 | #1D1F25 | 14.07 | 1.4.3 (4.5:1) | pass | type.css .w-value/.w-prose/.w-row-title; canvas .pc-para; controls.css .ed-input |
| paper | ink-primary on sunken (wells, hover rows, chips) | #1C1B1A | #EBE4D5 | 13.59 | 1.4.3 (4.5:1) | pass | type.css .w-value/.w-prose/.w-row-title; canvas .pc-para; controls.css .ed-input |
| ink | ink-primary on sunken (wells, hover rows, chips) | #ECEDF0 | #0C0D10 | 16.60 | 1.4.3 (4.5:1) | pass | type.css .w-value/.w-prose/.w-row-title; canvas .pc-para; controls.css .ed-input |
| paper | ink-primary on overlay (menus, windows, tooltips) | #1C1B1A | #FDFBF6 | 16.63 | 1.4.3 (4.5:1) | pass | type.css .w-value/.w-prose/.w-row-title; canvas .pc-para; controls.css .ed-input |
| ink | ink-primary on overlay (menus, windows, tooltips) | #ECEDF0 | #262933 | 12.39 | 1.4.3 (4.5:1) | pass | type.css .w-value/.w-prose/.w-row-title; canvas .pc-para; controls.css .ed-input |
| paper | ink-primary on panel (the docks) | #1C1B1A | #F3EFE6 | 14.99 | 1.4.3 (4.5:1) | pass | type.css .w-value/.w-prose/.w-row-title; canvas .pc-para; controls.css .ed-input |
| ink | ink-primary on panel (the docks) | #ECEDF0 | #17181D | 15.14 | 1.4.3 (4.5:1) | pass | type.css .w-value/.w-prose/.w-row-title; canvas .pc-para; controls.css .ed-input |
| paper | ink-primary on accent tint (selection, pressed, primary button) | #1C1B1A | #F4E4DC | 13.90 | 1.4.3 (4.5:1) | pass | type.css .w-value/.w-prose/.w-row-title; canvas .pc-para; controls.css .ed-input |
| ink | ink-primary on accent tint (selection, pressed, primary button) | #ECEDF0 | #322B2E | 11.80 | 1.4.3 (4.5:1) | pass | type.css .w-value/.w-prose/.w-row-title; canvas .pc-para; controls.css .ed-input |
| paper | ink-primary on accent tint 13% (primary button hover) | #1C1B1A | #F3E2DA | 13.68 | 1.4.3 (4.5:1) | pass | type.css .w-value/.w-prose/.w-row-title; canvas .pc-para; controls.css .ed-input |
| ink | ink-primary on accent tint 13% (primary button hover) | #ECEDF0 | #332C2F | 11.63 | 1.4.3 (4.5:1) | pass | type.css .w-value/.w-prose/.w-row-title; canvas .pc-para; controls.css .ed-input |
| paper | ink-primary on block tint (remove/danger hover) | #1C1B1A | #F5E3DC | 13.84 | 1.4.3 (4.5:1) | pass | type.css .w-value/.w-prose/.w-row-title; canvas .pc-para; controls.css .ed-input |
| ink | ink-primary on block tint (remove/danger hover) | #ECEDF0 | #33292D | 11.99 | 1.4.3 (4.5:1) | pass | type.css .w-value/.w-prose/.w-row-title; canvas .pc-para; controls.css .ed-input |
| paper | ink-primary on warn tint (packaging cover zone) | #1C1B1A | #EFE7DB | 14.02 | 1.4.3 (4.5:1) | pass | type.css .w-value/.w-prose/.w-row-title; canvas .pc-para; controls.css .ed-input |
| ink | ink-primary on warn tint (packaging cover zone) | #ECEDF0 | #312E2B | 11.53 | 1.4.3 (4.5:1) | pass | type.css .w-value/.w-prose/.w-row-title; canvas .pc-para; controls.css .ed-input |
| paper | ink-secondary on page | #5C574E | #F6F3EC | 6.47 | 1.4.3 (4.5:1) | pass | type.css .w-stamp; controls.css .ed-link; tooltip.css; marks.css .ed-breath-marker/.ed-pronunciation-marker/.ed-delivery-marker |
| ink | ink-secondary on page | #A9ABB4 | #101114 | 8.25 | 1.4.3 (4.5:1) | pass | type.css .w-stamp; controls.css .ed-link; tooltip.css; marks.css .ed-breath-marker/.ed-pronunciation-marker/.ed-delivery-marker |
| paper | ink-secondary on card (the manuscript) | #5C574E | #FDFBF6 | 6.93 | 1.4.3 (4.5:1) | pass | type.css .w-stamp; controls.css .ed-link; tooltip.css; marks.css .ed-breath-marker/.ed-pronunciation-marker/.ed-delivery-marker |
| ink | ink-secondary on card (the manuscript) | #A9ABB4 | #1D1F25 | 7.19 | 1.4.3 (4.5:1) | pass | type.css .w-stamp; controls.css .ed-link; tooltip.css; marks.css .ed-breath-marker/.ed-pronunciation-marker/.ed-delivery-marker |
| paper | ink-secondary on sunken (wells, hover rows, chips) | #5C574E | #EBE4D5 | 5.67 | 1.4.3 (4.5:1) | pass | type.css .w-stamp; controls.css .ed-link; tooltip.css; marks.css .ed-breath-marker/.ed-pronunciation-marker/.ed-delivery-marker |
| ink | ink-secondary on sunken (wells, hover rows, chips) | #A9ABB4 | #0C0D10 | 8.49 | 1.4.3 (4.5:1) | pass | type.css .w-stamp; controls.css .ed-link; tooltip.css; marks.css .ed-breath-marker/.ed-pronunciation-marker/.ed-delivery-marker |
| paper | ink-secondary on overlay (menus, windows, tooltips) | #5C574E | #FDFBF6 | 6.93 | 1.4.3 (4.5:1) | pass | type.css .w-stamp; controls.css .ed-link; tooltip.css; marks.css .ed-breath-marker/.ed-pronunciation-marker/.ed-delivery-marker |
| ink | ink-secondary on overlay (menus, windows, tooltips) | #A9ABB4 | #262933 | 6.34 | 1.4.3 (4.5:1) | pass | type.css .w-stamp; controls.css .ed-link; tooltip.css; marks.css .ed-breath-marker/.ed-pronunciation-marker/.ed-delivery-marker |
| paper | ink-secondary on panel (the docks) | #5C574E | #F3EFE6 | 6.25 | 1.4.3 (4.5:1) | pass | type.css .w-stamp; controls.css .ed-link; tooltip.css; marks.css .ed-breath-marker/.ed-pronunciation-marker/.ed-delivery-marker |
| ink | ink-secondary on panel (the docks) | #A9ABB4 | #17181D | 7.74 | 1.4.3 (4.5:1) | pass | type.css .w-stamp; controls.css .ed-link; tooltip.css; marks.css .ed-breath-marker/.ed-pronunciation-marker/.ed-delivery-marker |
| paper | ink-secondary on accent tint (selection, pressed, primary button) | #5C574E | #F4E4DC | 5.80 | 1.4.3 (4.5:1) | pass | type.css .w-stamp; controls.css .ed-link; tooltip.css; marks.css .ed-breath-marker/.ed-pronunciation-marker/.ed-delivery-marker |
| ink | ink-secondary on accent tint (selection, pressed, primary button) | #A9ABB4 | #322B2E | 6.03 | 1.4.3 (4.5:1) | pass | type.css .w-stamp; controls.css .ed-link; tooltip.css; marks.css .ed-breath-marker/.ed-pronunciation-marker/.ed-delivery-marker |
| paper | ink-secondary on accent tint 13% (primary button hover) | #5C574E | #F3E2DA | 5.70 | 1.4.3 (4.5:1) | pass | type.css .w-stamp; controls.css .ed-link; tooltip.css; marks.css .ed-breath-marker/.ed-pronunciation-marker/.ed-delivery-marker |
| ink | ink-secondary on accent tint 13% (primary button hover) | #A9ABB4 | #332C2F | 5.95 | 1.4.3 (4.5:1) | pass | type.css .w-stamp; controls.css .ed-link; tooltip.css; marks.css .ed-breath-marker/.ed-pronunciation-marker/.ed-delivery-marker |
| paper | ink-secondary on block tint (remove/danger hover) | #5C574E | #F5E3DC | 5.77 | 1.4.3 (4.5:1) | pass | type.css .w-stamp; controls.css .ed-link; tooltip.css; marks.css .ed-breath-marker/.ed-pronunciation-marker/.ed-delivery-marker |
| ink | ink-secondary on block tint (remove/danger hover) | #A9ABB4 | #33292D | 6.13 | 1.4.3 (4.5:1) | pass | type.css .w-stamp; controls.css .ed-link; tooltip.css; marks.css .ed-breath-marker/.ed-pronunciation-marker/.ed-delivery-marker |
| paper | ink-secondary on warn tint (packaging cover zone) | #5C574E | #EFE7DB | 5.85 | 1.4.3 (4.5:1) | pass | type.css .w-stamp; controls.css .ed-link; tooltip.css; marks.css .ed-breath-marker/.ed-pronunciation-marker/.ed-delivery-marker |
| ink | ink-secondary on warn tint (packaging cover zone) | #A9ABB4 | #312E2B | 5.89 | 1.4.3 (4.5:1) | pass | type.css .w-stamp; controls.css .ed-link; tooltip.css; marks.css .ed-breath-marker/.ed-pronunciation-marker/.ed-delivery-marker |
| paper | ink-faint on page | #6B665D | #F6F3EC | 5.14 | 1.4.3 (4.5:1) | pass | type.css .w-note/.w-label/.w-meta/.w-card-title/.w-empty; controls.css ::placeholder; canvas.css .pc-para[data-placeholder] |
| ink | ink-faint on page | #9DA0A9 | #101114 | 7.22 | 1.4.3 (4.5:1) | pass | type.css .w-note/.w-label/.w-meta/.w-card-title/.w-empty; controls.css ::placeholder; canvas.css .pc-para[data-placeholder] |
| paper | ink-faint on card (the manuscript) | #6B665D | #FDFBF6 | 5.51 | 1.4.3 (4.5:1) | pass | type.css .w-note/.w-label/.w-meta/.w-card-title/.w-empty; controls.css ::placeholder; canvas.css .pc-para[data-placeholder] |
| ink | ink-faint on card (the manuscript) | #9DA0A9 | #1D1F25 | 6.30 | 1.4.3 (4.5:1) | pass | type.css .w-note/.w-label/.w-meta/.w-card-title/.w-empty; controls.css ::placeholder; canvas.css .pc-para[data-placeholder] |
| paper | ink-faint on sunken (wells, hover rows, chips) | #6B665D | #EBE4D5 | 4.50 | 1.4.3 (4.5:1) | pass | type.css .w-note/.w-label/.w-meta/.w-card-title/.w-empty; controls.css ::placeholder; canvas.css .pc-para[data-placeholder] |
| ink | ink-faint on sunken (wells, hover rows, chips) | #9DA0A9 | #0C0D10 | 7.43 | 1.4.3 (4.5:1) | pass | type.css .w-note/.w-label/.w-meta/.w-card-title/.w-empty; controls.css ::placeholder; canvas.css .pc-para[data-placeholder] |
| paper | ink-faint on overlay (menus, windows, tooltips) | #6B665D | #FDFBF6 | 5.51 | 1.4.3 (4.5:1) | pass | type.css .w-note/.w-label/.w-meta/.w-card-title/.w-empty; controls.css ::placeholder; canvas.css .pc-para[data-placeholder] |
| ink | ink-faint on overlay (menus, windows, tooltips) | #9DA0A9 | #262933 | 5.55 | 1.4.3 (4.5:1) | pass | type.css .w-note/.w-label/.w-meta/.w-card-title/.w-empty; controls.css ::placeholder; canvas.css .pc-para[data-placeholder] |
| paper | ink-faint on panel (the docks) | #6B665D | #F3EFE6 | 4.97 | 1.4.3 (4.5:1) | pass | type.css .w-note/.w-label/.w-meta/.w-card-title/.w-empty; controls.css ::placeholder; canvas.css .pc-para[data-placeholder] |
| ink | ink-faint on panel (the docks) | #9DA0A9 | #17181D | 6.78 | 1.4.3 (4.5:1) | pass | type.css .w-note/.w-label/.w-meta/.w-card-title/.w-empty; controls.css ::placeholder; canvas.css .pc-para[data-placeholder] |
| paper | ink-faint on accent tint (selection, pressed, primary button) | #6B665D | #F4E4DC | 4.61 | 1.4.3 (4.5:1) | pass | type.css .w-note/.w-label/.w-meta/.w-card-title/.w-empty; controls.css ::placeholder; canvas.css .pc-para[data-placeholder] |
| ink | ink-faint on accent tint (selection, pressed, primary button) | #9DA0A9 | #322B2E | 5.28 | 1.4.3 (4.5:1) | pass | type.css .w-note/.w-label/.w-meta/.w-card-title/.w-empty; controls.css ::placeholder; canvas.css .pc-para[data-placeholder] |
| paper | ink-faint on accent tint 13% (primary button hover) | #6B665D | #F3E2DA | 4.53 | 1.4.3 (4.5:1) | pass | type.css .w-note/.w-label/.w-meta/.w-card-title/.w-empty; controls.css ::placeholder; canvas.css .pc-para[data-placeholder] |
| ink | ink-faint on accent tint 13% (primary button hover) | #9DA0A9 | #332C2F | 5.21 | 1.4.3 (4.5:1) | pass | type.css .w-note/.w-label/.w-meta/.w-card-title/.w-empty; controls.css ::placeholder; canvas.css .pc-para[data-placeholder] |
| paper | ink-faint on block tint (remove/danger hover) | #6B665D | #F5E3DC | 4.59 | 1.4.3 (4.5:1) | pass | type.css .w-note/.w-label/.w-meta/.w-card-title/.w-empty; controls.css ::placeholder; canvas.css .pc-para[data-placeholder] |
| ink | ink-faint on block tint (remove/danger hover) | #9DA0A9 | #33292D | 5.37 | 1.4.3 (4.5:1) | pass | type.css .w-note/.w-label/.w-meta/.w-card-title/.w-empty; controls.css ::placeholder; canvas.css .pc-para[data-placeholder] |
| paper | ink-faint on warn tint (packaging cover zone) | #6B665D | #EFE7DB | 4.65 | 1.4.3 (4.5:1) | pass | type.css .w-note/.w-label/.w-meta/.w-card-title/.w-empty; controls.css ::placeholder; canvas.css .pc-para[data-placeholder] |
| ink | ink-faint on warn tint (packaging cover zone) | #9DA0A9 | #312E2B | 5.16 | 1.4.3 (4.5:1) | pass | type.css .w-note/.w-label/.w-meta/.w-card-title/.w-empty; controls.css ::placeholder; canvas.css .pc-para[data-placeholder] |

#### Accent as text

| Theme | What | Foreground | Background | Ratio | Criterion | Result | Where |
|---|---|---|---|---|---|---|---|
| paper | accent text on page | #A23B24 | #F6F3EC | 5.95 | 1.4.3 (4.5:1) | pass | type.css:177; editor.css:1418,1599,1744; menubar.css:151; library.css:390 |
| ink | accent text on page | #E08A72 | #101114 | 7.24 | 1.4.3 (4.5:1) | pass | type.css:177; editor.css:1418,1599,1744; menubar.css:151; library.css:390 |
| paper | accent text on card (the manuscript) | #A23B24 | #FDFBF6 | 6.37 | 1.4.3 (4.5:1) | pass | type.css:177; editor.css:1418,1599,1744; menubar.css:151; library.css:390 |
| ink | accent text on card (the manuscript) | #E08A72 | #1D1F25 | 6.31 | 1.4.3 (4.5:1) | pass | type.css:177; editor.css:1418,1599,1744; menubar.css:151; library.css:390 |
| paper | accent text on sunken (wells, hover rows, chips) | #A23B24 | #EBE4D5 | 5.21 | 1.4.3 (4.5:1) | pass | type.css:177; editor.css:1418,1599,1744; menubar.css:151; library.css:390 |
| ink | accent text on sunken (wells, hover rows, chips) | #E08A72 | #0C0D10 | 7.45 | 1.4.3 (4.5:1) | pass | type.css:177; editor.css:1418,1599,1744; menubar.css:151; library.css:390 |
| paper | accent text on overlay (menus, windows, tooltips) | #A23B24 | #FDFBF6 | 6.37 | 1.4.3 (4.5:1) | pass | type.css:177; editor.css:1418,1599,1744; menubar.css:151; library.css:390 |
| ink | accent text on overlay (menus, windows, tooltips) | #E08A72 | #262933 | 5.56 | 1.4.3 (4.5:1) | pass | type.css:177; editor.css:1418,1599,1744; menubar.css:151; library.css:390 |
| paper | accent text on panel (the docks) | #A23B24 | #F3EFE6 | 5.74 | 1.4.3 (4.5:1) | pass | type.css:177; editor.css:1418,1599,1744; menubar.css:151; library.css:390 |
| ink | accent text on panel (the docks) | #E08A72 | #17181D | 6.79 | 1.4.3 (4.5:1) | pass | type.css:177; editor.css:1418,1599,1744; menubar.css:151; library.css:390 |
| paper | accent text on accent tint (selection, pressed, primary button) | #A23B24 | #F4E4DC | 5.33 | 1.4.3 (4.5:1) | pass | type.css:177; editor.css:1418,1599,1744; menubar.css:151; library.css:390 |
| ink | accent text on accent tint (selection, pressed, primary button) | #E08A72 | #322B2E | 5.29 | 1.4.3 (4.5:1) | pass | type.css:177; editor.css:1418,1599,1744; menubar.css:151; library.css:390 |
| paper | accent hover text on card | #8A3120 | #FDFBF6 | 7.99 | 1.4.3 (4.5:1) | pass | canvas.css:139 |
| ink | accent hover text on card | #D76A4B | #1D1F25 | 4.75 | 1.4.3 (4.5:1) | pass | canvas.css:139 |
| paper | ink-on-accent on the solid accent | #FDFBF6 | #A23B24 | 6.37 | 1.4.3 (4.5:1) | pass | editor.css:306; styles.css:266 |
| ink | ink-on-accent on the solid accent | #0B1214 | #E08A72 | 7.24 | 1.4.3 (4.5:1) | pass | editor.css:306; styles.css:266 |
| paper | ink-on-accent on the accent hover | #FDFBF6 | #8A3120 | 7.99 | 1.4.3 (4.5:1) | pass | editor.css:315; styles.css:274 |
| ink | ink-on-accent on the accent hover | #0B1214 | #D76A4B | 5.45 | 1.4.3 (4.5:1) | pass | editor.css:315; styles.css:274 |

#### Status colours

| Theme | What | Foreground | Background | Ratio | Criterion | Result | Where |
|---|---|---|---|---|---|---|---|
| paper | status-block text on page | #A6342A | #F6F3EC | 6.02 | 1.4.3 (4.5:1) | pass | studioWindow.css:579; packaging.css:114; editor.css:1340; library.css:456 |
| ink | status-block text on page | #E97264 | #101114 | 6.34 | 1.4.3 (4.5:1) | pass | studioWindow.css:579; packaging.css:114; editor.css:1340; library.css:456 |
| paper | status-block text on card (the manuscript) | #A6342A | #FDFBF6 | 6.45 | 1.4.3 (4.5:1) | pass | studioWindow.css:579; packaging.css:114; editor.css:1340; library.css:456 |
| ink | status-block text on card (the manuscript) | #E97264 | #1D1F25 | 5.53 | 1.4.3 (4.5:1) | pass | studioWindow.css:579; packaging.css:114; editor.css:1340; library.css:456 |
| paper | status-block text on overlay (menus, windows, tooltips) | #A6342A | #FDFBF6 | 6.45 | 1.4.3 (4.5:1) | pass | studioWindow.css:579; packaging.css:114; editor.css:1340; library.css:456 |
| ink | status-block text on overlay (menus, windows, tooltips) | #E97264 | #262933 | 4.87 | 1.4.3 (4.5:1) | pass | studioWindow.css:579; packaging.css:114; editor.css:1340; library.css:456 |
| paper | status-block text on panel (the docks) | #A6342A | #F3EFE6 | 5.82 | 1.4.3 (4.5:1) | pass | studioWindow.css:579; packaging.css:114; editor.css:1340; library.css:456 |
| ink | status-block text on panel (the docks) | #E97264 | #17181D | 5.96 | 1.4.3 (4.5:1) | pass | studioWindow.css:579; packaging.css:114; editor.css:1340; library.css:456 |
| paper | status-warn text on page | #8A5E00 | #F6F3EC | 5.15 | 1.4.3 (4.5:1) | pass | packaging.css:268 |
| ink | status-warn text on page | #E0A93E | #101114 | 8.91 | 1.4.3 (4.5:1) | pass | packaging.css:268 |
| paper | status-warn text on card (the manuscript) | #8A5E00 | #FDFBF6 | 5.52 | 1.4.3 (4.5:1) | pass | packaging.css:268 |
| ink | status-warn text on card (the manuscript) | #E0A93E | #1D1F25 | 7.78 | 1.4.3 (4.5:1) | pass | packaging.css:268 |
| paper | status-warn text on overlay (menus, windows, tooltips) | #8A5E00 | #FDFBF6 | 5.52 | 1.4.3 (4.5:1) | pass | packaging.css:268 |
| ink | status-warn text on overlay (menus, windows, tooltips) | #E0A93E | #262933 | 6.85 | 1.4.3 (4.5:1) | pass | packaging.css:268 |
| paper | status-warn text on panel (the docks) | #8A5E00 | #F3EFE6 | 4.97 | 1.4.3 (4.5:1) | pass | packaging.css:268 |
| ink | status-warn text on panel (the docks) | #E0A93E | #17181D | 8.37 | 1.4.3 (4.5:1) | pass | packaging.css:268 |
| paper | status-pass text on page | #2E6B3F | #F6F3EC | 5.76 | 1.4.3 (4.5:1) | pass | packaging.css:271 |
| ink | status-pass text on page | #66B27A | #101114 | 7.38 | 1.4.3 (4.5:1) | pass | packaging.css:271 |
| paper | status-pass text on card (the manuscript) | #2E6B3F | #FDFBF6 | 6.17 | 1.4.3 (4.5:1) | pass | packaging.css:271 |
| ink | status-pass text on card (the manuscript) | #66B27A | #1D1F25 | 6.44 | 1.4.3 (4.5:1) | pass | packaging.css:271 |
| paper | status-pass text on overlay (menus, windows, tooltips) | #2E6B3F | #FDFBF6 | 6.17 | 1.4.3 (4.5:1) | pass | packaging.css:271 |
| ink | status-pass text on overlay (menus, windows, tooltips) | #66B27A | #262933 | 5.68 | 1.4.3 (4.5:1) | pass | packaging.css:271 |
| paper | status-pass text on panel (the docks) | #2E6B3F | #F3EFE6 | 5.56 | 1.4.3 (4.5:1) | pass | packaging.css:271 |
| ink | status-pass text on panel (the docks) | #66B27A | #17181D | 6.93 | 1.4.3 (4.5:1) | pass | packaging.css:271 |
| paper | status-block text/icon on block tint | #A6342A | #F5E3DC | 5.37 | 1.4.3 (4.5:1) | pass | editor.css:1340-1341; library.css:456-457 |
| ink | status-block text/icon on block tint | #E97264 | #33292D | 4.72 | 1.4.3 (4.5:1) | pass | editor.css:1340-1341; library.css:456-457 |
| paper | block tint against card | #F5E3DC | #FDFBF6 | 1.20 | exempt: hover | exempt | editor.css:1341 |
| ink | block tint against card | #33292D | #1D1F25 | 1.17 | exempt: hover | exempt | editor.css:1341 |
| paper | warn dashed border against card | #8A5E00 | #FDFBF6 | 5.52 | 1.4.11 (3:1) | pass | packaging.css:465 |
| ink | warn dashed border against card | #E0A93E | #1D1F25 | 7.78 | 1.4.11 (3:1) | pass | packaging.css:465 |
| paper | warn tint against card | #EFE7DB | #FDFBF6 | 1.19 | not required | note | packaging.css:466 |
| ink | warn tint against card | #312E2B | #1D1F25 | 1.22 | not required | note | packaging.css:466 |

#### Toasts and badges

| Theme | What | Foreground | Background | Ratio | Criterion | Result | Where |
|---|---|---|---|---|---|---|---|
| paper | toast text (ink-on-accent on ink-primary) | #FDFBF6 | #1C1B1A | 16.63 | 1.4.3 (4.5:1) | pass | noticeToast.css:25-26 |
| ink | toast text (ink-on-accent on ink-primary) | #0B1214 | #ECEDF0 | 16.15 | 1.4.3 (4.5:1) | pass | noticeToast.css:25-26 |
| paper | toast overflow line at 75% opacity | #C5C3BF | #1C1B1A | 9.77 | 1.4.3 (4.5:1) | pass | noticeToast.css:111 |
| ink | toast overflow line at 75% opacity | #43494B | #ECEDF0 | 7.82 | 1.4.3 (4.5:1) | pass | noticeToast.css:111 |
| paper | toast dismiss ✕ at 70% opacity | #BAB8B4 | #1C1B1A | 8.68 | 1.4.11 (3:1) | pass | noticeToast.css:92 |
| ink | toast dismiss ✕ at 70% opacity | #4F5456 | #ECEDF0 | 6.56 | 1.4.11 (3:1) | pass | noticeToast.css:92 |
| paper | toast focus ring (ink-on-accent) on the toast | #FDFBF6 | #1C1B1A | 16.63 | 1.4.11 (3:1) | pass | noticeToast.css:74,103 |
| ink | toast focus ring (ink-on-accent) on the toast | #0B1214 | #ECEDF0 | 16.15 | 1.4.11 (3:1) | pass | noticeToast.css:74,103 |
| paper | error toast ring (status-block) on the toast | #A6342A | #1C1B1A | 2.58 | not required | note | noticeToast.css:59 |
| ink | error toast ring (status-block) on the toast | #E97264 | #ECEDF0 | 2.54 | not required | note | noticeToast.css:59 |
| paper | toast body against the page | #1C1B1A | #F6F3EC | 15.52 | not required | pass | noticeToast.css:25 |
| ink | toast body against the page | #ECEDF0 | #101114 | 16.13 | not required | pass | noticeToast.css:25 |
| paper | badge text (ink-on-status on ink-primary) | #FDFBF6 | #1C1B1A | 16.63 | 1.4.3 (4.5:1) | pass | packaging.css:437,479; deliverables.css:478 |
| ink | badge text (ink-on-status on ink-primary) | #12130F | #ECEDF0 | 15.93 | 1.4.3 (4.5:1) | pass | packaging.css:437,479; deliverables.css:478 |

#### Marks as text

| Theme | What | Foreground | Background | Ratio | Criterion | Result | Where |
|---|---|---|---|---|---|---|---|
| paper | chart-2 text on card | #2E5AA8 | #FDFBF6 | 6.46 | 1.4.3 (4.5:1) | pass | canvas.css:175 |
| ink | chart-2 text on card | #7DA2E8 | #1D1F25 | 6.44 | 1.4.3 (4.5:1) | pass | canvas.css:175 |
| paper | chart-3 text on card | #2E6B3F | #FDFBF6 | 6.17 | 1.4.3 (4.5:1) | pass | canvas.css:226 |
| ink | chart-3 text on card | #66B27A | #1D1F25 | 6.44 | 1.4.3 (4.5:1) | pass | canvas.css:226 |
| paper | chart-6 text on card | #6B5CA8 | #FDFBF6 | 5.46 | 1.4.3 (4.5:1) | pass | marks.css:507 |
| ink | chart-6 text on card | #A99BE0 | #1D1F25 | 6.63 | 1.4.3 (4.5:1) | pass | marks.css:507 |

#### Text colour (writer)

| Theme | What | Foreground | Background | Ratio | Criterion | Result | Where |
|---|---|---|---|---|---|---|---|
| paper | Text colour red on card | #A6342A | #FDFBF6 | 6.45 | 1.4.3 (4.5:1) | pass | marks.css:424-441 |
| ink | Text colour red on card | #E06A5C | #1D1F25 | 5.01 | 1.4.3 (4.5:1) | pass | marks.css:424-441 |
| paper | Text colour yellow on card | #6D6100 | #FDFBF6 | 6.04 | 1.4.3 (4.5:1) | pass | marks.css:424-441 |
| ink | Text colour yellow on card | #D9C750 | #1D1F25 | 9.60 | 1.4.3 (4.5:1) | pass | marks.css:424-441 |
| paper | Text colour green on card | #2E6B3F | #FDFBF6 | 6.17 | 1.4.3 (4.5:1) | pass | marks.css:424-441 |
| ink | Text colour green on card | #66B27A | #1D1F25 | 6.44 | 1.4.3 (4.5:1) | pass | marks.css:424-441 |
| paper | Text colour teal on card | #0E5F63 | #FDFBF6 | 7.16 | 1.4.3 (4.5:1) | pass | marks.css:424-441 |
| ink | Text colour teal on card | #4FB3B8 | #1D1F25 | 6.65 | 1.4.3 (4.5:1) | pass | marks.css:424-441 |
| paper | Text colour blue on card | #2E5AA8 | #FDFBF6 | 6.46 | 1.4.3 (4.5:1) | pass | marks.css:424-441 |
| ink | Text colour blue on card | #7DA2E8 | #1D1F25 | 6.44 | 1.4.3 (4.5:1) | pass | marks.css:424-441 |
| paper | Text colour purple on card | #6B5CA8 | #FDFBF6 | 5.46 | 1.4.3 (4.5:1) | pass | marks.css:424-441 |
| ink | Text colour purple on card | #A99BE0 | #1D1F25 | 6.63 | 1.4.3 (4.5:1) | pass | marks.css:424-441 |

#### Highlight

| Theme | What | Foreground | Background | Ratio | Criterion | Result | Where |
|---|---|---|---|---|---|---|---|
| paper | body text on red highlight | #1C1B1A | #E3BFB9 | 10.17 | 1.4.3 (4.5:1) | pass | marks.css:395-423; sharing.css:204-216; versionHistory.css:264-276 |
| ink | body text on red highlight | #ECEDF0 | #924C46 | 5.36 | 1.4.3 (4.5:1) | pass | marks.css:395-423; sharing.css:204-216; versionHistory.css:264-276 |
| paper | red highlight against the manuscript | #E3BFB9 | #FDFBF6 | 1.64 | 1.4.11 (3:1) | **FAIL** | warraq.css:156-161 (paper), 294-299 (ink) |
| ink | red highlight against the manuscript | #924C46 | #1D1F25 | 2.62 | 1.4.11 (3:1) | **FAIL** | warraq.css:156-161 (paper), 294-299 (ink) |
| paper | body text on yellow highlight | #1C1B1A | #F7EDAC | 14.47 | 1.4.3 (4.5:1) | pass | marks.css:395-423; sharing.css:204-216; versionHistory.css:264-276 |
| ink | body text on yellow highlight | #ECEDF0 | #686236 | 5.29 | 1.4.3 (4.5:1) | pass | marks.css:395-423; sharing.css:204-216; versionHistory.css:264-276 |
| paper | yellow highlight against the manuscript | #F7EDAC | #FDFBF6 | 1.15 | 1.4.11 (3:1) | **FAIL** | warraq.css:156-161 (paper), 294-299 (ink) |
| ink | yellow highlight against the manuscript | #686236 | #1D1F25 | 2.66 | 1.4.11 (3:1) | **FAIL** | warraq.css:156-161 (paper), 294-299 (ink) |
| paper | body text on green highlight | #1C1B1A | #BFD0BF | 10.64 | 1.4.3 (4.5:1) | pass | marks.css:395-423; sharing.css:204-216; versionHistory.css:264-276 |
| ink | body text on green highlight | #ECEDF0 | #41684F | 5.41 | 1.4.3 (4.5:1) | pass | marks.css:395-423; sharing.css:204-216; versionHistory.css:264-276 |
| paper | green highlight against the manuscript | #BFD0BF | #FDFBF6 | 1.56 | 1.4.11 (3:1) | **FAIL** | warraq.css:156-161 (paper), 294-299 (ink) |
| ink | green highlight against the manuscript | #41684F | #1D1F25 | 2.60 | 1.4.11 (3:1) | **FAIL** | warraq.css:156-161 (paper), 294-299 (ink) |
| paper | body text on teal highlight | #1C1B1A | #BFD2D0 | 10.93 | 1.4.3 (4.5:1) | pass | marks.css:395-423; sharing.css:204-216; versionHistory.css:264-276 |
| ink | body text on teal highlight | #ECEDF0 | #36696E | 5.27 | 1.4.3 (4.5:1) | pass | marks.css:395-423; sharing.css:204-216; versionHistory.css:264-276 |
| paper | teal highlight against the manuscript | #BFD2D0 | #FDFBF6 | 1.52 | 1.4.11 (3:1) | **FAIL** | warraq.css:156-161 (paper), 294-299 (ink) |
| ink | teal highlight against the manuscript | #36696E | #1D1F25 | 2.67 | 1.4.11 (3:1) | **FAIL** | warraq.css:156-161 (paper), 294-299 (ink) |
| paper | body text on blue highlight | #1C1B1A | #C3CEE0 | 10.83 | 1.4.3 (4.5:1) | pass | marks.css:395-423; sharing.css:204-216; versionHistory.css:264-276 |
| ink | body text on blue highlight | #ECEDF0 | #4D6086 | 5.38 | 1.4.3 (4.5:1) | pass | marks.css:395-423; sharing.css:204-216; versionHistory.css:264-276 |
| paper | blue highlight against the manuscript | #C3CEE0 | #FDFBF6 | 1.54 | 1.4.11 (3:1) | **FAIL** | warraq.css:156-161 (paper), 294-299 (ink) |
| ink | blue highlight against the manuscript | #4D6086 | #1D1F25 | 2.61 | 1.4.11 (3:1) | **FAIL** | warraq.css:156-161 (paper), 294-299 (ink) |
| paper | body text on purple highlight | #1C1B1A | #D7D2E2 | 11.63 | 1.4.3 (4.5:1) | pass | marks.css:395-423; sharing.css:204-216; versionHistory.css:264-276 |
| ink | body text on purple highlight | #ECEDF0 | #635D82 | 5.25 | 1.4.3 (4.5:1) | pass | marks.css:395-423; sharing.css:204-216; versionHistory.css:264-276 |
| paper | purple highlight against the manuscript | #D7D2E2 | #FDFBF6 | 1.43 | 1.4.11 (3:1) | **FAIL** | warraq.css:156-161 (paper), 294-299 (ink) |
| ink | purple highlight against the manuscript | #635D82 | #1D1F25 | 2.68 | 1.4.11 (3:1) | **FAIL** | warraq.css:156-161 (paper), 294-299 (ink) |
| paper | Text colour red inside a red highlight | #A6342A | #E3BFB9 | 3.95 | 1.4.3 (4.5:1) | **FAIL** (writer combo) | marks.css |
| ink | Text colour red inside a red highlight | #E06A5C | #924C46 | 1.91 | 1.4.3 (4.5:1) | **FAIL** (writer combo) | marks.css |
| paper | Text colour yellow inside a yellow highlight | #6D6100 | #F7EDAC | 5.26 | 1.4.3 (4.5:1) | pass | marks.css |
| ink | Text colour yellow inside a yellow highlight | #D9C750 | #686236 | 3.61 | 1.4.3 (4.5:1) | **FAIL** (writer combo) | marks.css |
| paper | Text colour green inside a green highlight | #2E6B3F | #BFD0BF | 3.95 | 1.4.3 (4.5:1) | **FAIL** (writer combo) | marks.css |
| ink | Text colour green inside a green highlight | #66B27A | #41684F | 2.48 | 1.4.3 (4.5:1) | **FAIL** (writer combo) | marks.css |
| paper | Text colour teal inside a teal highlight | #0E5F63 | #BFD2D0 | 4.71 | 1.4.3 (4.5:1) | pass | marks.css |
| ink | Text colour teal inside a teal highlight | #4FB3B8 | #36696E | 2.49 | 1.4.3 (4.5:1) | **FAIL** (writer combo) | marks.css |
| paper | Text colour blue inside a blue highlight | #2E5AA8 | #C3CEE0 | 4.21 | 1.4.3 (4.5:1) | **FAIL** (writer combo) | marks.css |
| ink | Text colour blue inside a blue highlight | #7DA2E8 | #4D6086 | 2.46 | 1.4.3 (4.5:1) | **FAIL** (writer combo) | marks.css |
| paper | Text colour purple inside a purple highlight | #6B5CA8 | #D7D2E2 | 3.82 | 1.4.3 (4.5:1) | **FAIL** (writer combo) | marks.css |
| ink | Text colour purple inside a purple highlight | #A99BE0 | #635D82 | 2.47 | 1.4.3 (4.5:1) | **FAIL** (writer combo) | marks.css |

#### Comment anchor

| Theme | What | Foreground | Background | Ratio | Criterion | Result | Where |
|---|---|---|---|---|---|---|---|
| paper | open comment tint against the manuscript | #EBE2CF | #FDFBF6 | 1.24 | 1.4.11 (3:1) | **FAIL** | marks.css:52-55 |
| ink | open comment tint against the manuscript | #3C3529 | #1D1F25 | 1.36 | 1.4.11 (3:1) | **FAIL** | marks.css:52-55 |
| paper | body text on an open comment | #1C1B1A | #EBE2CF | 13.36 | 1.4.3 (4.5:1) | pass | marks.css:52-55 |
| ink | body text on an open comment | #ECEDF0 | #3C3529 | 10.35 | 1.4.3 (4.5:1) | pass | marks.css:52-55 |
| paper | resolved comment tint against the manuscript | #F5F0E5 | #FDFBF6 | 1.10 | not required | note | marks.css:59-61 |
| ink | resolved comment tint against the manuscript | #2B2927 | #1D1F25 | 1.14 | not required | note | marks.css:59-61 |

#### Selection

| Theme | What | Foreground | Background | Ratio | Criterion | Result | Where |
|---|---|---|---|---|---|---|---|
| paper | selection against the manuscript | #F4E4DC | #FDFBF6 | 1.20 | 1.4.11 (3:1) | **FAIL** | base.css:423-425 |
| ink | selection against the manuscript | #322B2E | #1D1F25 | 1.19 | 1.4.11 (3:1) | **FAIL** | base.css:423-425 |
| paper | body text on the selection | #1C1B1A | #F4E4DC | 13.90 | 1.4.3 (4.5:1) | pass | base.css:423-425 |
| ink | body text on the selection | #ECEDF0 | #322B2E | 11.80 | 1.4.3 (4.5:1) | pass | base.css:423-425 |
| paper | teleprompter dark: selection against its stage | #313132 | #0B0B0C | 1.51 | 1.4.11 (3:1) | **FAIL** | teleprompter.css:292; base.css:127 |
| ink | teleprompter dark: selection against its stage | #313132 | #0B0B0C | 1.51 | 1.4.11 (3:1) | **FAIL** | teleprompter.css:292; base.css:127 |
| paper | teleprompter light: selection against its stage | #C3C3C2 | #F7F7F5 | 1.64 | 1.4.11 (3:1) | **FAIL** | teleprompter.css:295; base.css:128 |
| ink | teleprompter light: selection against its stage | #C3C3C2 | #F7F7F5 | 1.64 | 1.4.11 (3:1) | **FAIL** | teleprompter.css:295; base.css:128 |
| paper | teleprompter dark: text on selection | #F5F5F4 | #313132 | 11.91 | 1.4.3 (4.5:1) | pass | teleprompter.css:292 |
| ink | teleprompter dark: text on selection | #F5F5F4 | #313132 | 11.91 | 1.4.3 (4.5:1) | pass | teleprompter.css:292 |
| paper | teleprompter light: text on selection | #131313 | #C3C3C2 | 10.53 | 1.4.3 (4.5:1) | pass | teleprompter.css:295 |
| ink | teleprompter light: text on selection | #131313 | #C3C3C2 | 10.53 | 1.4.3 (4.5:1) | pass | teleprompter.css:295 |
| paper | selected block outline (image, divider) on card | #A23B24 | #FDFBF6 | 6.37 | 1.4.11 (3:1) | pass | canvas.css:36 |
| ink | selected block outline (image, divider) on card | #E08A72 | #1D1F25 | 6.31 | 1.4.11 (3:1) | pass | canvas.css:36 |

#### Find

| Theme | What | Foreground | Background | Ratio | Criterion | Result | Where |
|---|---|---|---|---|---|---|---|
| paper | every match: fill against the manuscript | #EBE4D5 | #FDFBF6 | 1.22 | 1.4.11 (3:1) | **FAIL** | marks.css:140-144 |
| ink | every match: fill against the manuscript | #0C0D10 | #1D1F25 | 1.18 | 1.4.11 (3:1) | **FAIL** | marks.css:140-144 |
| paper | every match: 1px ring against the manuscript | #E2E0DC | #FDFBF6 | 1.27 | 1.4.11 (3:1) | **FAIL** | marks.css:143 |
| ink | every match: 1px ring against the manuscript | #3D3E44 | #1D1F25 | 1.55 | 1.4.11 (3:1) | **FAIL** | marks.css:143 |
| paper | body text on a match | #1C1B1A | #EBE4D5 | 13.59 | 1.4.3 (4.5:1) | pass | marks.css:142 |
| ink | body text on a match | #ECEDF0 | #0C0D10 | 16.60 | 1.4.3 (4.5:1) | pass | marks.css:142 |
| paper | current match: fill against the manuscript | #F4E4DC | #FDFBF6 | 1.20 | not required | note | marks.css:145-148 |
| ink | current match: fill against the manuscript | #322B2E | #1D1F25 | 1.19 | not required | note | marks.css:145-148 |
| paper | current match: accent ring against the manuscript | #A23B24 | #FDFBF6 | 6.37 | 1.4.11 (3:1) | pass | marks.css:147 |
| ink | current match: accent ring against the manuscript | #E08A72 | #1D1F25 | 6.31 | 1.4.11 (3:1) | pass | marks.css:147 |
| paper | current match: accent ring against every-match fill | #A23B24 | #EBE4D5 | 5.21 | 1.4.11 (3:1) | pass | marks.css:142,147 |
| ink | current match: accent ring against every-match fill | #E08A72 | #0C0D10 | 7.45 | 1.4.11 (3:1) | pass | marks.css:142,147 |
| paper | body text on the current match | #1C1B1A | #F4E4DC | 13.90 | 1.4.3 (4.5:1) | pass | marks.css:146 |
| ink | body text on the current match | #ECEDF0 | #322B2E | 11.80 | 1.4.3 (4.5:1) | pass | marks.css:146 |
| paper | held range (tint) against the manuscript | #F4E4DC | #FDFBF6 | 1.20 | 1.4.11 (3:1) | **FAIL** | canvas.css:742 |
| ink | held range (tint) against the manuscript | #322B2E | #1D1F25 | 1.19 | 1.4.11 (3:1) | **FAIL** | canvas.css:742 |

#### Marks over words

| Theme | What | Foreground | Background | Ratio | Criterion | Result | Where |
|---|---|---|---|---|---|---|---|
| paper | source link underline (solid 1px) against the manuscript | #2E5AA8 | #FDFBF6 | 6.46 | 1.4.11 (3:1) | pass | marks.css:68-74 |
| ink | source link underline (solid 1px) against the manuscript | #7DA2E8 | #1D1F25 | 6.44 | 1.4.11 (3:1) | pass | marks.css:68-74 |
| paper | on-screen text and quote card underline (dotted 1px) against the manuscript | #6B5CA8 | #FDFBF6 | 5.46 | 1.4.11 (3:1) | pass | marks.css:86-92 |
| ink | on-screen text and quote card underline (dotted 1px) against the manuscript | #A99BE0 | #1D1F25 | 6.63 | 1.4.11 (3:1) | pass | marks.css:86-92 |
| paper | shot row underline (dashed 1px) against the manuscript | #2E6B3F | #FDFBF6 | 6.17 | 1.4.11 (3:1) | pass | marks.css:106-112 |
| ink | shot row underline (dashed 1px) against the manuscript | #66B27A | #1D1F25 | 6.44 | 1.4.11 (3:1) | pass | marks.css:106-112 |
| paper | keep as-is underline (dashed 1px) against the manuscript | #8A5E00 | #FDFBF6 | 5.52 | 1.4.11 (3:1) | pass | marks.css:126-132 |
| ink | keep as-is underline (dashed 1px) against the manuscript | #E0A93E | #1D1F25 | 7.78 | 1.4.11 (3:1) | pass | marks.css:126-132 |
| paper | emphasis overline and writer underline (currentcolor = body ink) | #1C1B1A | #FDFBF6 | 16.63 | 1.4.11 (3:1) | pass | marks.css:327-368 |
| ink | emphasis overline and writer underline (currentcolor = body ink) | #ECEDF0 | #1D1F25 | 14.07 | 1.4.11 (3:1) | pass | marks.css:327-368 |
| paper | delivery marker edge (chart-2 at 40%) against the manuscript | #AABBD7 | #FDFBF6 | 1.88 | exempt: text-identifies | exempt | marks.css:462 |
| ink | delivery marker edge (chart-2 at 40%) against the manuscript | #435373 | #1D1F25 | 2.14 | exempt: text-identifies | exempt | marks.css:462 |
| paper | Shorts mark chip fill against the manuscript | #EBE4D5 | #FDFBF6 | 1.22 | exempt: text-identifies | exempt | editor.css:1544,1575 |
| ink | Shorts mark chip fill against the manuscript | #0C0D10 | #1D1F25 | 1.18 | exempt: text-identifies | exempt | editor.css:1544,1575 |
| paper | Shorts mark chip, pressed: accent edge against the manuscript | #A23B24 | #FDFBF6 | 6.37 | 1.4.11 (3:1) | pass | editor.css:1599-1602 |
| ink | Shorts mark chip, pressed: accent edge against the manuscript | #E08A72 | #1D1F25 | 6.31 | 1.4.11 (3:1) | pass | editor.css:1599-1602 |
| paper | Shorts mark chip, pressed: fill against unpressed fill | #F4E4DC | #EBE4D5 | 1.02 | not required | note | editor.css:1544,1600 |
| ink | Shorts mark chip, pressed: fill against unpressed fill | #322B2E | #0C0D10 | 1.41 | not required | note | editor.css:1544,1600 |
| paper | heading rule (line-strong) on card | #BEBCB8 | #FDFBF6 | 1.83 | exempt: decoration | exempt | canvas.css:99 |
| ink | heading rule (line-strong) on card | #616266 | #1D1F25 | 2.70 | exempt: decoration | exempt | canvas.css:99 |
| paper | heading rule with a marker (accent) on card | #A23B24 | #FDFBF6 | 6.37 | 1.4.11 (3:1) | pass | canvas.css:106 |
| ink | heading rule with a marker (accent) on card | #E08A72 | #1D1F25 | 6.31 | 1.4.11 (3:1) | pass | canvas.css:106 |
| paper | collaborator caret (mark red, 2px) against the manuscript | #A6342A | #FDFBF6 | 6.45 | 1.4.11 (3:1) | pass | sharing.css:150-165 |
| ink | collaborator caret (mark red, 2px) against the manuscript | #E06A5C | #1D1F25 | 5.01 | 1.4.11 (3:1) | pass | sharing.css:150-165 |
| paper | collaborator caret (mark yellow, 2px) against the manuscript | #EACB00 | #FDFBF6 | 1.56 | 1.4.11 (3:1) | **FAIL** | sharing.css:156 |
| ink | collaborator caret (mark yellow, 2px) against the manuscript | #D9C750 | #1D1F25 | 9.60 | 1.4.11 (3:1) | pass | sharing.css:156 |
| paper | collaborator caret (mark green, 2px) against the manuscript | #2E6B3F | #FDFBF6 | 6.17 | 1.4.11 (3:1) | pass | sharing.css:150-165 |
| ink | collaborator caret (mark green, 2px) against the manuscript | #66B27A | #1D1F25 | 6.44 | 1.4.11 (3:1) | pass | sharing.css:150-165 |
| paper | collaborator caret (mark blue, 2px) against the manuscript | #2E5AA8 | #FDFBF6 | 6.46 | 1.4.11 (3:1) | pass | sharing.css:150-165 |
| ink | collaborator caret (mark blue, 2px) against the manuscript | #7DA2E8 | #1D1F25 | 6.44 | 1.4.11 (3:1) | pass | sharing.css:150-165 |
| paper | collaborator caret (mark purple, 2px) against the manuscript | #6B5CA8 | #FDFBF6 | 5.46 | 1.4.11 (3:1) | pass | sharing.css:150-165 |
| ink | collaborator caret (mark purple, 2px) against the manuscript | #A99BE0 | #1D1F25 | 6.63 | 1.4.11 (3:1) | pass | sharing.css:150-165 |
| paper | version compare: added text wash (accent 16%) against the manuscript | #EEDCD4 | #FDFBF6 | 1.28 | 1.4.11 (3:1) | **FAIL** | versionHistory.css:257 |
| ink | version compare: added text wash (accent 16%) against the manuscript | #3C3031 | #1D1F25 | 1.30 | 1.4.11 (3:1) | **FAIL** | versionHistory.css:257 |
| paper | version compare: body text on added wash | #1C1B1A | #EEDCD4 | 12.96 | 1.4.3 (4.5:1) | pass | versionHistory.css:257 |
| ink | version compare: body text on added wash | #ECEDF0 | #3C3031 | 10.81 | 1.4.3 (4.5:1) | pass | versionHistory.css:257 |
| paper | version compare: removed text fill (sunken) against the manuscript | #EBE4D5 | #FDFBF6 | 1.22 | not required | note | versionHistory.css:261 |
| ink | version compare: removed text fill (sunken) against the manuscript | #0C0D10 | #1D1F25 | 1.18 | not required | note | versionHistory.css:261 |
| paper | version compare: strike line (mark yellow) on removed fill | #EACB00 | #EBE4D5 | 1.27 | 1.4.11 (3:1) | **FAIL** | versionHistory.css:282 |
| ink | version compare: strike line (mark yellow) on removed fill | #D9C750 | #0C0D10 | 11.32 | 1.4.11 (3:1) | pass | versionHistory.css:282 |

#### Focus ring

| Theme | What | Foreground | Background | Ratio | Criterion | Result | Where |
|---|---|---|---|---|---|---|---|
| paper | focus ring on page | #A23B24 | #F6F3EC | 5.95 | 1.4.11 (3:1) | pass | base.css:34; controls.css:98 |
| ink | focus ring on page | #E08A72 | #101114 | 7.24 | 1.4.11 (3:1) | pass | base.css:34; controls.css:98 |
| paper | focus ring on card (the manuscript) | #A23B24 | #FDFBF6 | 6.37 | 1.4.11 (3:1) | pass | base.css:34; controls.css:98 |
| ink | focus ring on card (the manuscript) | #E08A72 | #1D1F25 | 6.31 | 1.4.11 (3:1) | pass | base.css:34; controls.css:98 |
| paper | focus ring on sunken (wells, hover rows, chips) | #A23B24 | #EBE4D5 | 5.21 | 1.4.11 (3:1) | pass | base.css:34; controls.css:98 |
| ink | focus ring on sunken (wells, hover rows, chips) | #E08A72 | #0C0D10 | 7.45 | 1.4.11 (3:1) | pass | base.css:34; controls.css:98 |
| paper | focus ring on overlay (menus, windows, tooltips) | #A23B24 | #FDFBF6 | 6.37 | 1.4.11 (3:1) | pass | base.css:34; controls.css:98 |
| ink | focus ring on overlay (menus, windows, tooltips) | #E08A72 | #262933 | 5.56 | 1.4.11 (3:1) | pass | base.css:34; controls.css:98 |
| paper | focus ring on panel (the docks) | #A23B24 | #F3EFE6 | 5.74 | 1.4.11 (3:1) | pass | base.css:34; controls.css:98 |
| ink | focus ring on panel (the docks) | #E08A72 | #17181D | 6.79 | 1.4.11 (3:1) | pass | base.css:34; controls.css:98 |
| paper | focus ring on ground | #A23B24 | #DFD7C6 | 4.60 | 1.4.11 (3:1) | pass | base.css:34; controls.css:98 |
| ink | focus ring on ground | #E08A72 | #08090B | 7.63 | 1.4.11 (3:1) | pass | base.css:34; controls.css:98 |
| paper | focus ring on accent tint (selection, pressed, primary button) | #A23B24 | #F4E4DC | 5.33 | 1.4.11 (3:1) | pass | base.css:34; controls.css:98 |
| ink | focus ring on accent tint (selection, pressed, primary button) | #E08A72 | #322B2E | 5.29 | 1.4.11 (3:1) | pass | base.css:34; controls.css:98 |

#### Borders

| Theme | What | Foreground | Background | Ratio | Criterion | Result | Where |
|---|---|---|---|---|---|---|---|
| paper | control border (line-control) on page | #9A9894 | #F6F3EC | 2.60 | 1.4.11 (3:1) | **FAIL** | base.css:79,252; controls.css:57 |
| ink | control border (line-control) on page | #797A7B | #101114 | 4.39 | 1.4.11 (3:1) | pass | base.css:79,252; controls.css:57 |
| paper | control border (line-control) on card (the manuscript) | #9F9D9A | #FDFBF6 | 2.62 | 1.4.11 (3:1) | **FAIL** | base.css:79,252; controls.css:57 |
| ink | control border (line-control) on card (the manuscript) | #808285 | #1D1F25 | 4.27 | 1.4.11 (3:1) | pass | base.css:79,252; controls.css:57 |
| paper | control border (line-control) on overlay (menus, windows, tooltips) | #9F9D9A | #FDFBF6 | 2.62 | 1.4.11 (3:1) | **FAIL** | base.css:79,252; controls.css:57 |
| ink | control border (line-control) on overlay (menus, windows, tooltips) | #85878D | #262933 | 4.04 | 1.4.11 (3:1) | pass | base.css:79,252; controls.css:57 |
| paper | control border (line-control) on panel (the docks) | #999690 | #F3EFE6 | 2.57 | 1.4.11 (3:1) | **FAIL** | base.css:79,252; controls.css:57 |
| ink | control border (line-control) on panel (the docks) | #7D7E80 | #17181D | 4.36 | 1.4.11 (3:1) | pass | base.css:79,252; controls.css:57 |
| paper | control border (line-control) on sunken (wells, hover rows, chips) | #949086 | #EBE4D5 | 2.52 | 1.4.11 (3:1) | **FAIL** | base.css:79,252; controls.css:57 |
| ink | control border (line-control) on sunken (wells, hover rows, chips) | #777779 | #0C0D10 | 4.35 | 1.4.11 (3:1) | pass | base.css:79,252; controls.css:57 |
| paper | field bottom line / field edge (line-hairline) on card (the manuscript) | #E2E0DC | #FDFBF6 | 1.27 | 1.4.11 (3:1) | **FAIL** | materials.css:81,216; properties.css:669; editor.css:150; takes.css:112; deliverables.css:143; styles.css:172 |
| ink | field bottom line / field edge (line-hairline) on card (the manuscript) | #3D3E44 | #1D1F25 | 1.55 | 1.4.11 (3:1) | **FAIL** | materials.css:81,216; properties.css:669; editor.css:150; takes.css:112; deliverables.css:143; styles.css:172 |
| paper | field bottom line / field edge (line-hairline) on overlay (menus, windows, tooltips) | #E2E0DC | #FDFBF6 | 1.27 | 1.4.11 (3:1) | **FAIL** | materials.css:81,216; properties.css:669; editor.css:150; takes.css:112; deliverables.css:143; styles.css:172 |
| ink | field bottom line / field edge (line-hairline) on overlay (menus, windows, tooltips) | #444750 | #262933 | 1.56 | 1.4.11 (3:1) | **FAIL** | materials.css:81,216; properties.css:669; editor.css:150; takes.css:112; deliverables.css:143; styles.css:172 |
| paper | field bottom line / field edge (line-hairline) on panel (the docks) | #D9D6CE | #F3EFE6 | 1.27 | 1.4.11 (3:1) | **FAIL** | materials.css:81,216; properties.css:669; editor.css:150; takes.css:112; deliverables.css:143; styles.css:172 |
| ink | field bottom line / field edge (line-hairline) on panel (the docks) | #37383D | #17181D | 1.52 | 1.4.11 (3:1) | **FAIL** | materials.css:81,216; properties.css:669; editor.css:150; takes.css:112; deliverables.css:143; styles.css:172 |
| paper | field bottom line / field edge (line-hairline) on page | #DCD9D3 | #F6F3EC | 1.27 | 1.4.11 (3:1) | **FAIL** | materials.css:81,216; properties.css:669; editor.css:150; takes.css:112; deliverables.css:143; styles.css:172 |
| ink | field bottom line / field edge (line-hairline) on page | #313235 | #101114 | 1.47 | 1.4.11 (3:1) | **FAIL** | materials.css:81,216; properties.css:669; editor.css:150; takes.css:112; deliverables.css:143; styles.css:172 |
| paper | line-strong on card (the manuscript) | #BEBCB8 | #FDFBF6 | 1.83 | not required | note | controls.css:72; editor.css:1377,1586; deliverables.css:693 |
| ink | line-strong on card (the manuscript) | #616266 | #1D1F25 | 2.70 | not required | note | controls.css:72; editor.css:1377,1586; deliverables.css:693 |
| paper | line-strong on overlay (menus, windows, tooltips) | #BEBCB8 | #FDFBF6 | 1.83 | not required | note | controls.css:72; editor.css:1377,1586; deliverables.css:693 |
| ink | line-strong on overlay (menus, windows, tooltips) | #676970 | #262933 | 2.65 | not required | note | controls.css:72; editor.css:1377,1586; deliverables.css:693 |
| paper | line-strong on panel (the docks) | #B7B4AD | #F3EFE6 | 1.80 | not required | note | controls.css:72; editor.css:1377,1586; deliverables.css:693 |
| ink | line-strong on panel (the docks) | #5D5D61 | #17181D | 2.70 | not required | note | controls.css:72; editor.css:1377,1586; deliverables.css:693 |
| paper | line-strong on page | #B9B7B1 | #F6F3EC | 1.81 | not required | note | controls.css:72; editor.css:1377,1586; deliverables.css:693 |
| ink | line-strong on page | #58585B | #101114 | 2.66 | not required | note | controls.css:72; editor.css:1377,1586; deliverables.css:693 |
| paper | field well (sunken) on card (the manuscript) | #EBE4D5 | #FDFBF6 | 1.22 | 1.4.11 (3:1) | **FAIL** | controls.css:174; library.css:95 |
| ink | field well (sunken) on card (the manuscript) | #0C0D10 | #1D1F25 | 1.18 | 1.4.11 (3:1) | **FAIL** | controls.css:174; library.css:95 |
| paper | field well (sunken) on overlay (menus, windows, tooltips) | #EBE4D5 | #FDFBF6 | 1.22 | 1.4.11 (3:1) | **FAIL** | controls.css:174; library.css:95 |
| ink | field well (sunken) on overlay (menus, windows, tooltips) | #0C0D10 | #262933 | 1.34 | 1.4.11 (3:1) | **FAIL** | controls.css:174; library.css:95 |
| paper | field well (sunken) on panel (the docks) | #EBE4D5 | #F3EFE6 | 1.10 | 1.4.11 (3:1) | **FAIL** | controls.css:174; library.css:95 |
| ink | field well (sunken) on panel (the docks) | #0C0D10 | #17181D | 1.10 | 1.4.11 (3:1) | **FAIL** | controls.css:174; library.css:95 |
| paper | field well (sunken) on page | #EBE4D5 | #F6F3EC | 1.14 | 1.4.11 (3:1) | **FAIL** | controls.css:174; library.css:95 |
| ink | field well (sunken) on page | #0C0D10 | #101114 | 1.03 | 1.4.11 (3:1) | **FAIL** | controls.css:174; library.css:95 |
| paper | page-coloured field on card | #F6F3EC | #FDFBF6 | 1.07 | 1.4.11 (3:1) | **FAIL** | craft.css:265; properties.css:700 |
| ink | page-coloured field on card | #101114 | #1D1F25 | 1.15 | 1.4.11 (3:1) | **FAIL** | craft.css:265; properties.css:700 |
| paper | page-coloured field on panel | #F6F3EC | #F3EFE6 | 1.04 | 1.4.11 (3:1) | **FAIL** | properties.css:700 |
| ink | page-coloured field on panel | #101114 | #17181D | 1.07 | 1.4.11 (3:1) | **FAIL** | properties.css:700 |
| paper | primary button edge (accent) on card | #A23B24 | #FDFBF6 | 6.37 | 1.4.11 (3:1) | pass | controls.css:87; library.css:279 |
| ink | primary button edge (accent) on card | #E08A72 | #1D1F25 | 6.31 | 1.4.11 (3:1) | pass | controls.css:87; library.css:279 |
| paper | primary button edge (accent) on overlay | #A23B24 | #FDFBF6 | 6.37 | 1.4.11 (3:1) | pass | controls.css:87 |
| ink | primary button edge (accent) on overlay | #E08A72 | #262933 | 5.56 | 1.4.11 (3:1) | pass | controls.css:87 |
| paper | separators (line-hairline) on card | #E2E0DC | #FDFBF6 | 1.27 | exempt: decoration | exempt | 120+ rules |
| ink | separators (line-hairline) on card | #3D3E44 | #1D1F25 | 1.55 | exempt: decoration | exempt | 120+ rules |
| paper | dock seam (line-seam) against the canvas | #D0CECA | #FDFBF6 | 1.52 | exempt: decoration | exempt | base.css:95,259 |
| ink | dock seam (line-seam) against the canvas | #3D3E44 | #1D1F25 | 1.55 | exempt: decoration | exempt | base.css:95,259 |

#### States

| Theme | What | Foreground | Background | Ratio | Criterion | Result | Where |
|---|---|---|---|---|---|---|---|
| paper | selected tree row (sunken) against the dock | #EBE4D5 | #F3EFE6 | 1.10 | 1.4.11 (3:1) | **FAIL** | projectTree.css:186 |
| ink | selected tree row (sunken) against the dock | #0C0D10 | #17181D | 1.10 | 1.4.11 (3:1) | **FAIL** | projectTree.css:186 |
| paper | current tree row bar (accent, 2px) against the dock | #A23B24 | #F3EFE6 | 5.74 | 1.4.11 (3:1) | pass | projectTree.css:194 |
| ink | current tree row bar (accent, 2px) against the dock | #E08A72 | #17181D | 6.79 | 1.4.11 (3:1) | pass | projectTree.css:194 |
| paper | current tree row bar (accent) on a selected row | #A23B24 | #EBE4D5 | 5.21 | 1.4.11 (3:1) | pass | projectTree.css:186,194 |
| ink | current tree row bar (accent) on a selected row | #E08A72 | #0C0D10 | 7.45 | 1.4.11 (3:1) | pass | projectTree.css:186,194 |
| paper | location bar (line-strong, 2px) against the dock | #B7B4AD | #F3EFE6 | 1.80 | 1.4.11 (3:1) | **FAIL** | projectTree.css:205 |
| ink | location bar (line-strong, 2px) against the dock | #5D5D61 | #17181D | 2.70 | 1.4.11 (3:1) | **FAIL** | projectTree.css:205 |
| paper | drop indicator (accent, 2px) against the dock | #A23B24 | #F3EFE6 | 5.74 | 1.4.11 (3:1) | pass | projectTree.css:319; editor.css:1015 |
| ink | drop indicator (accent, 2px) against the dock | #E08A72 | #17181D | 6.79 | 1.4.11 (3:1) | pass | projectTree.css:319; editor.css:1015 |
| paper | pressed format button (sunken) against the toolbar | #EBE4D5 | #FDFBF6 | 1.22 | 1.4.11 (3:1) | **FAIL** | canvas.css:444 |
| ink | pressed format button (sunken) against the toolbar | #0C0D10 | #1D1F25 | 1.18 | 1.4.11 (3:1) | **FAIL** | canvas.css:444 |
| paper | pressed format button ring (line-strong) on its sunken fill | #B1ACA1 | #EBE4D5 | 1.79 | 1.4.11 (3:1) | **FAIL** | canvas.css:445 |
| ink | pressed format button ring (line-strong) on its sunken fill | #555658 | #0C0D10 | 2.64 | 1.4.11 (3:1) | **FAIL** | canvas.css:445 |
| paper | pressed toggle edge (accent) on the bar | #A23B24 | #F6F3EC | 5.95 | 1.4.11 (3:1) | pass | editor.css:1254,1601,1746,1869 |
| ink | pressed toggle edge (accent) on the bar | #E08A72 | #101114 | 7.24 | 1.4.11 (3:1) | pass | editor.css:1254,1601,1746,1869 |
| paper | pressed library filter (sunken) against the card filter | #EBE4D5 | #FDFBF6 | 1.22 | 1.4.11 (3:1) | **FAIL** | library.css:651-653 |
| ink | pressed library filter (sunken) against the card filter | #0C0D10 | #1D1F25 | 1.18 | 1.4.11 (3:1) | **FAIL** | library.css:651-653 |
| paper | checked swatch ring (line-strong) on the swatch menu | #BEBCB8 | #FDFBF6 | 1.83 | 1.4.11 (3:1) | **FAIL** | canvas.css:567 |
| ink | checked swatch ring (line-strong) on the swatch menu | #616266 | #1D1F25 | 2.70 | 1.4.11 (3:1) | **FAIL** | canvas.css:567 |
| paper | current menu/palette row (sunken) on overlay | #EBE4D5 | #FDFBF6 | 1.22 | 1.4.11 (3:1) | **FAIL** | styles.css:215; canvas.css:689 |
| ink | current menu/palette row (sunken) on overlay | #0C0D10 | #262933 | 1.34 | 1.4.11 (3:1) | **FAIL** | styles.css:215; canvas.css:689 |
| paper | checkbox checked fill (accent) on card | #A23B24 | #FDFBF6 | 6.37 | 1.4.11 (3:1) | pass | craft.css:233,393,512 |
| ink | checkbox checked fill (accent) on card | #E08A72 | #1D1F25 | 6.31 | 1.4.11 (3:1) | pass | craft.css:233,393,512 |
| paper | resizer highlight (accent) against the ground | #A23B24 | #DFD7C6 | 4.60 | exempt: hover | pass | editor.css:867 |
| ink | resizer highlight (accent) against the ground | #E08A72 | #08090B | 7.63 | exempt: hover | pass | editor.css:867 |

#### Swatches and dots

| Theme | What | Foreground | Background | Ratio | Criterion | Result | Where |
|---|---|---|---|---|---|---|---|
| paper | Highlight menu chip red on the menu | #A6342A | #FDFBF6 | 6.45 | not required | pass | canvas.css:614-629 |
| ink | Highlight menu chip red on the menu | #E06A5C | #1D1F25 | 5.01 | not required | pass | canvas.css:614-629 |
| paper | Highlight menu chip yellow on the menu | #EACB00 | #FDFBF6 | 1.56 | not required | note | canvas.css:614-629 |
| ink | Highlight menu chip yellow on the menu | #D9C750 | #1D1F25 | 9.60 | not required | pass | canvas.css:614-629 |
| paper | Highlight menu chip green on the menu | #2E6B3F | #FDFBF6 | 6.17 | not required | pass | canvas.css:614-629 |
| ink | Highlight menu chip green on the menu | #66B27A | #1D1F25 | 6.44 | not required | pass | canvas.css:614-629 |
| paper | Highlight menu chip teal on the menu | #0E5F63 | #FDFBF6 | 7.16 | not required | pass | canvas.css:614-629 |
| ink | Highlight menu chip teal on the menu | #4FB3B8 | #1D1F25 | 6.65 | not required | pass | canvas.css:614-629 |
| paper | Highlight menu chip blue on the menu | #2E5AA8 | #FDFBF6 | 6.46 | not required | pass | canvas.css:614-629 |
| ink | Highlight menu chip blue on the menu | #7DA2E8 | #1D1F25 | 6.44 | not required | pass | canvas.css:614-629 |
| paper | Highlight menu chip purple on the menu | #6B5CA8 | #FDFBF6 | 5.46 | not required | pass | canvas.css:614-629 |
| ink | Highlight menu chip purple on the menu | #A99BE0 | #1D1F25 | 6.63 | not required | pass | canvas.css:614-629 |
| paper | version history author dot, yellow, on the dock | #EACB00 | #F3EFE6 | 1.40 | not required | note | versionHistory.css:143 |
| ink | version history author dot, yellow, on the dock | #D9C750 | #17181D | 10.33 | not required | pass | versionHistory.css:143 |
| paper | version history plain dot (ink-faint) on the dock | #6B665D | #F3EFE6 | 4.97 | not required | pass | versionHistory.css:137 |
| ink | version history plain dot (ink-faint) on the dock | #9DA0A9 | #17181D | 6.78 | not required | pass | versionHistory.css:137 |

#### Greyed and dimmed

| Theme | What | Foreground | Background | Ratio | Criterion | Result | Where |
|---|---|---|---|---|---|---|---|
| paper | focus mode: dimmed paragraphs at 32% | #B5B3B0 | #FDFBF6 | 2.02 | 1.4.3 (4.5:1) | **FAIL** | canvas.css:318 |
| ink | focus mode: dimmed paragraphs at 32% | #5F6166 | #1D1F25 | 2.66 | 1.4.3 (4.5:1) | **FAIL** | canvas.css:318 |
| paper | thread filter: other sections at 20% | #D0CECA | #FDFBF6 | 1.52 | 1.4.3 (4.5:1) | **FAIL** | canvas.css:332 |
| ink | thread filter: other sections at 20% | #46484E | #1D1F25 | 1.80 | 1.4.3 (4.5:1) | **FAIL** | canvas.css:332 |
| paper | teleprompter focus: other lines at 32% (dark stage) | #565656 | #0B0B0C | 2.68 | 1.4.3 (4.5:1) | **FAIL** | teleprompter.css:190 |
| ink | teleprompter focus: other lines at 32% (dark stage) | #565656 | #0B0B0C | 2.68 | 1.4.3 (4.5:1) | **FAIL** | teleprompter.css:190 |
| paper | teleprompter quiet ink (cues, guides, breath) on dark stage | #9C9C9C | #0B0B0C | 7.17 | 1.4.3 (4.5:1) | pass | teleprompter.css:304; base.css:108 |
| ink | teleprompter quiet ink (cues, guides, breath) on dark stage | #9C9C9C | #0B0B0C | 7.17 | 1.4.3 (4.5:1) | pass | teleprompter.css:304; base.css:108 |
| paper | teleprompter quiet ink on light stage | #6E6E6D | #F7F7F5 | 4.76 | 1.4.3 (4.5:1) | pass | teleprompter.css:310; base.css:112 |
| ink | teleprompter quiet ink on light stage | #6E6E6D | #F7F7F5 | 4.76 | 1.4.3 (4.5:1) | pass | teleprompter.css:310; base.css:112 |
| paper | teleprompter ink on dark stage | #F5F5F4 | #0B0B0C | 18.03 | 1.4.3 (4.5:1) | pass | teleprompter.css:273 |
| ink | teleprompter ink on dark stage | #F5F5F4 | #0B0B0C | 18.03 | 1.4.3 (4.5:1) | pass | teleprompter.css:273 |
| paper | teleprompter ink on light stage | #131313 | #F7F7F5 | 17.32 | 1.4.3 (4.5:1) | pass | teleprompter.css:278 |
| ink | teleprompter ink on light stage | #131313 | #F7F7F5 | 17.32 | 1.4.3 (4.5:1) | pass | teleprompter.css:278 |
| paper | receded preview frame label at 50% | #A8A49A | #F4F0E6 | 2.19 | 1.4.3 (4.5:1) | **FAIL** | preview.css:166-182 |
| ink | receded preview frame label at 50% | #5F6168 | #15161B | 2.92 | 1.4.3 (4.5:1) | **FAIL** | preview.css:166-182 |
| paper | preview caption box text | #EBE4D5 | #413F3C | 8.29 | 1.4.3 (4.5:1) | pass | preview.css:383-384 |
| ink | preview caption box text | #0C0D10 | #C4C5C8 | 11.26 | 1.4.3 (4.5:1) | pass | preview.css:383-384 |
| paper | preview camera label text | #EBE4D5 | #4A4743 | 7.30 | 1.4.3 (4.5:1) | pass | preview.css:291-292 |
| ink | preview camera label text | #0C0D10 | #BBBCBF | 10.23 | 1.4.3 (4.5:1) | pass | preview.css:291-292 |
| paper | disabled controls (ink-faint) on card | #6B665D | #FDFBF6 | 5.51 | exempt: inactive | pass | controls.css:103,130,196 |
| ink | disabled controls (ink-faint) on card | #9DA0A9 | #1D1F25 | 6.30 | exempt: inactive | pass | controls.css:103,130,196 |
| paper | disabled move buttons at 35% | #BEBAB1 | #F3EFE6 | 1.69 | exempt: inactive | exempt | editor.css:1071 |
| ink | disabled move buttons at 35% | #4A4B52 | #17181D | 2.04 | exempt: inactive | exempt | editor.css:1071 |
| paper | dragged row ghost at 45% | #92908A | #F3EFE6 | 2.78 | not required | note | editor.css:1001 |
| ink | dragged row ghost at 45% | #77787C | #17181D | 4.02 | not required | note | editor.css:1001 |

#### Hand-off exports (light only, fixed values)

| Theme | What | Foreground | Background | Ratio | Criterion | Result | Where |
|---|---|---|---|---|---|---|---|
| export | body text (#1A1A1A) on red highlight | #1A1A1A | #E4C2BF | 10.58 | 1.4.3 (4.5:1) | pass | packages/core/src/export.ts:669-683; deliverableExports.ts:1301-1323 |
| export | red highlight against the white page | #E4C2BF | #FFFFFF | 1.64 | 1.4.11 (3:1) | **FAIL** | packages/core/src/export.ts:669-683; deliverableExports.ts:1301-1323 |
| export | body text (#1A1A1A) on yellow highlight | #1A1A1A | #F9EFB3 | 14.94 | 1.4.3 (4.5:1) | pass | packages/core/src/export.ts:669-683; deliverableExports.ts:1301-1323 |
| export | yellow highlight against the white page | #F9EFB3 | #FFFFFF | 1.17 | 1.4.11 (3:1) | **FAIL** | packages/core/src/export.ts:669-683; deliverableExports.ts:1301-1323 |
| export | body text (#1A1A1A) on green highlight | #1A1A1A | #D5E2D9 | 13.02 | 1.4.3 (4.5:1) | pass | packages/core/src/export.ts:669-683; deliverableExports.ts:1301-1323 |
| export | green highlight against the white page | #D5E2D9 | #FFFFFF | 1.34 | 1.4.11 (3:1) | **FAIL** | packages/core/src/export.ts:669-683; deliverableExports.ts:1301-1323 |
| export | body text (#1A1A1A) on blue highlight | #1A1A1A | #D5DEEF | 12.87 | 1.4.3 (4.5:1) | pass | packages/core/src/export.ts:669-683; deliverableExports.ts:1301-1323 |
| export | blue highlight against the white page | #D5DEEF | #FFFFFF | 1.35 | 1.4.11 (3:1) | **FAIL** | packages/core/src/export.ts:669-683; deliverableExports.ts:1301-1323 |
| export | body text (#1A1A1A) on teal highlight | #1A1A1A | #CFE0E1 | 12.77 | 1.4.3 (4.5:1) | pass | packages/core/src/export.ts:669-683; deliverableExports.ts:1301-1323 |
| export | teal highlight against the white page | #CFE0E1 | #FFFFFF | 1.36 | 1.4.11 (3:1) | **FAIL** | packages/core/src/export.ts:669-683; deliverableExports.ts:1301-1323 |
| export | body text (#1A1A1A) on purple highlight | #1A1A1A | #DEDAEE | 12.74 | 1.4.3 (4.5:1) | pass | packages/core/src/export.ts:669-683; deliverableExports.ts:1301-1323 |
| export | purple highlight against the white page | #DEDAEE | #FFFFFF | 1.37 | 1.4.11 (3:1) | **FAIL** | packages/core/src/export.ts:669-683; deliverableExports.ts:1301-1323 |
| export | Text colour red on the white page | #A6342A | #FFFFFF | 6.68 | 1.4.3 (4.5:1) | pass | packages/core/src/export.ts:669-683; deliverableExports.ts:1301-1323 |
| export | Text colour yellow on the white page | #6D6100 | #FFFFFF | 6.25 | 1.4.3 (4.5:1) | pass | packages/core/src/export.ts:669-683; deliverableExports.ts:1301-1323 |
| export | Text colour teal on the white page | #0E5F63 | #FFFFFF | 7.41 | 1.4.3 (4.5:1) | pass | packages/core/src/export.ts:669-683; deliverableExports.ts:1301-1323 |
| export | Text colour blue on the white page | #2E5AA8 | #FFFFFF | 6.68 | 1.4.3 (4.5:1) | pass | packages/core/src/export.ts:669-683; deliverableExports.ts:1301-1323 |
| export | Text colour green on the white page | #2E6B3F | #FFFFFF | 6.38 | 1.4.3 (4.5:1) | pass | packages/core/src/export.ts:669-683; deliverableExports.ts:1301-1323 |
| export | Text colour purple on the white page | #6B5CA8 | #FFFFFF | 5.64 | 1.4.3 (4.5:1) | pass | packages/core/src/export.ts:669-683; deliverableExports.ts:1301-1323 |
| export | clock stamps and quote footers (#555) on white | #555555 | #FFFFFF | 7.46 | 1.4.3 (4.5:1) | pass | packages/core/src/export.ts:669-683; deliverableExports.ts:1301-1323 |
| export | email body text (#333) on white | #333333 | #FFFFFF | 12.63 | 1.4.3 (4.5:1) | pass | packages/core/src/export.ts:669-683; deliverableExports.ts:1301-1323 |


### 1.2 What fails, by kind

**The highlight.** Ink: 2.60–2.68:1 against the manuscript for all six. The body ink on them reads 5.25–5.41:1, so the text is fine and the mark is not. Paper: 1.15 (yellow) to 1.64 (red) against the card; text on them 10.2–14.5:1. The hand-off page (`packages/core/src/export.ts:669-683`, also the print sheet, the email and the Word file) draws its own light washes on white at 1.17–1.64:1. The same wash tokens paint a collaborator's selection (`sharing.css:204-216`) and a collaborator's additions in version history (`versionHistory.css:264-276`), so those fail with them.

**Text colour inside a highlight of the same colour** (a writer's combination): Paper red, green, blue, purple at 3.82–4.21:1; Ink all six at 1.91–3.61:1. Word and Docs let a writer make the same combinations; the studio cannot guard every pair a writer chooses, but it can make the same-colour pair readable once the washes change.

**The comment anchor.** Open comment (`--w-chart-4` at 16%, `marks.css:52-55`): 1.24:1 Paper, 1.36:1 Ink. Resolved (7%) is a deliberate trace at 1.10 / 1.14:1 and is listed as not required.

**Selection, and the things that look like it.** `::selection` is the accent tint (`base.css:423-425`): 1.20:1 Paper, 1.19:1 Ink against the manuscript. The held range (`canvas.css:742`) uses the very same tint and fails the same way. Version history's single-author addition (`--w-accent-nile` at 16%) is 1.28 / 1.30:1. The teleprompter's own selection washes are 1.51:1 (dark stage) and 1.64:1 (light stage), the same in both app themes.

**Find.** Every match (`.pc-find-hit`): the sunken fill is 1.22 / 1.18:1 and its hairline ring 1.27 / 1.55:1. The current match passes, because its 1px accent ring is 6.37 / 6.31:1 against the card and 5.21 / 7.45:1 against the other matches' fill.

**Field edges and wells.** Where a field's only visible edge is `--w-line-hairline` (material fields, comment boxes, the project name, the takes field, the file select, the command palette field): 1.27:1 Paper, 1.47–1.56:1 Ink. Where it is only a sunken well (`.ed-input--well`, library search): 1.10–1.22:1 Paper, 1.03–1.34:1 Ink. Where it is only the page colour on a card or in a dock (craft fields, the Inspector note): 1.04–1.15:1.

**Control edges, Paper only.** `--w-line-control` composites to 2.51–2.62:1 on Paper's surfaces. `base.css:73-78` says this line "composites to >=3:1 against the card surface"; it does not. Ink's version passes at 4.04–4.39:1. WCAG does not require an edge on a button whose words identify it, but the studio's own contract says this token exists to meet 3:1, and a text field that uses it would need it.

**States a person must see.** The selected tree row (sunken on the dock) 1.10:1 in both themes. The keyboard cursor row in menus and the command palette (sunken on overlay) 1.22 / 1.34:1. A pressed format button: sunken fill 1.22 / 1.18:1 plus a `--w-line-strong` ring at 1.79 / 2.64:1. A pressed library filter: sunken fill 1.22 / 1.18:1. The checked swatch ring 1.83 / 2.70:1. The "you are here" location bar in the tree (`--w-line-strong`, 2px) 1.80 / 2.70:1. The current-row bar, drop indicators and pressed toggles that use the accent edge all pass (5.21–7.45:1).

**Text dimmed by opacity.** Focus mode at 32%: 2.02 / 2.66:1. The thread filter at 20%: 1.52 / 1.80:1. The teleprompter's focus at 32%: 2.68:1. A receded preview frame's label at 50%: 2.19 / 2.92:1. These are modes the writer turns on, and WCAG has no exception for them. The default view passes.

**Paper yellow used as a line.** A collaborator's caret, a version-history strike line and author dot use `--w-mark-yellow` (`#EACB00`, the wash source) rather than `--w-mark-yellow-ink`: 1.56:1 and 1.27:1 on Paper. Ink passes.

**What passes, and why it matters for the fix.** The accent passes as text (5.21–7.45:1) and as a ring or edge (4.60–7.63:1) on every surface in both themes. `--w-ink-faint` passes on every surface and tint (4.50–7.43:1). The Ink `--w-line-control` passes. So most non-highlight failures can be fixed with a token the studio already has, drawn where a faint one is drawn now.

### 1.3 Colour as the only sign (SC 1.4.1)

- **Keep as-is and shot row are told apart by colour alone.** Both are 1px dashed underlines; one is `--w-chart-4` (amber), the other `--w-chart-3` (green). `marks.css:114-125` records this as a known limit ("MUST share a style and be told apart by COLOUR"). This fails 1.4.1 for anyone who cannot tell amber from green.
- **An open comment and a yellow highlight, on Paper, are both warm yellowish fills** (`#EBE2CF` and `#F7EDAC`), told apart by hue only. `marks.css:376-383` says the yellow was "tuned to a visibly different hue" from the comment amber. That is a colour difference, not a second sign.
- **Selection, the held range and the current find match share one fill** (`--w-accent-nile-tint`). The find match adds an accent ring; selection and the held range look identical. That is not a 1.4.1 failure, but it is one look with two meanings.
- **The six highlight and text colours differ by hue alone**, as in Word and Docs. The colour is the writer's own content, and each swatch is named in the menu, so this is acceptable. The presence of a highlight must still reach 3:1, or it too becomes colour alone.
- **Status words** ("Met", "Not yet", "Found") carry their meaning in the word; the colour only agrees. Collaborator colours carry a name label. The tree's current row adds weight and a bar. These pass.


## 2. How established products keep a highlight visible in dark mode

Read first: `docs/studio/research/INDEX.md`, `highlight-colors-in-dark-mode.md` (Notion, the Word and Docs failure reports) and `color-palettes-for-professional-creative-tools.md`. Those were reused, not searched again. The web was searched only for what the corpus lacks: Word's own statement on dark-mode colours, Apple's published system colour values, Apple Notes and Pages, Obsidian's defaults, VS Code's defaults, Material's guidance and the WCAG texts. Every page used is listed in §6 with its address and the date read, and a copy is in `contrast/pages/`.

### 2.1 The two models

**Model 1: darken the highlight, keep the text light.**

| Product | What it does | Published values | Measured on its own page |
|---|---|---|---|
| Notion | Dark highlight backgrounds are separate colours, dark and muted; the text colour does not change. | Page `#191919`, text `#D4D4D4`; yellow bg `#372E20`, red `#332523`, green `#242B26`, blue `#1F282D`, purple `#2A2430`, orange `#36291F` (third-party compiled table, updated 2026-07-07). | Highlight vs page 1.17–1.32:1. Text on it 9.0–10.2:1. |
| Microsoft Word (dark canvas, since 2021) | "Colors within your document will also be shifted to accommodate the new color contrast"; reds, blues and yellows are "shifted slightly to mute" them (Word team post, Ali Forelli, 2021). The source colours are Word's highlight palette, which ECMA-376 fixes (yellow `FFFF00`, green `00FF00`, cyan `00FFFF`, magenta `FF00FF`, blue `0000FF`, red `FF0000`, and eight darker ones). The shifted dark values are not published. | ECMA-376 values only. | Not measurable. Users report the result: Outlook (2024) "the yellow highlighting is almost black, fading into the dark mode background"; a Word Q&A in the corpus reports "highlighted text becomes invisible". |
| OneNote | A "Dark Mode lens" meant to keep content "at the same visibility and contrast as in Light Mode" without inverting it (Microsoft 365 blog, 2019). | None. | Microsoft support, 2020: pale highlighter colours "absorbed" on the dark theme is "by design"; the workaround is "use bright colors". |
| VS Code, default dark themes | Find matches and selection are mid-dark fills; the text keeps its own colours. The source says these colours must stay translucent "so as not to hide underlying decorations". | Dark+: editor `#1E1E1E`, text `#BBBBBB`, current match `#515C6A`, other matches `#EA5C0055`, selection `#264F78`. Dark Modern: editor `#1F1F1F`, text `#CCCCCC`, current match `#9E6A03`. | Dark+: current match 2.45:1, other matches 1.59:1, selection 1.96:1. Dark Modern: current match 3.55:1, but its text drops to 2.90:1. |
| Obsidian | One yellow highlight at 40% alpha over the page in both themes; text unchanged. | `#FFFF0066` on `#202020`, text `#DCDDDE` (community Style Settings plugin's copy of the defaults; the current app's value is not published first-party). | Highlight 3.54:1, but text on it 3.39:1. |
| Material 3 containers | A tinted container is tone 30 in the dark scheme with its text at tone 90. Its contrast curve against the surface is 1:1 at the standard contrast level; it only has to reach 3:1 at "medium" and 4.5:1 at "high" contrast (`color_spec_2021.ts`, `primaryContainer`, `ContrastCurve(1, 1, 3, 4.5)`). | Tones, not hex: surface tone 6, container 30, text 90. | Container vs surface about 1.98:1 (computed from the tones). Text on it about 7.2:1. |

Every product in this camp lands below 3:1 against its own page, or keeps 3:1 and loses 4.5:1 on the text. The arithmetic in §3.1 shows why: on a near-black page, a fill light enough to stand 3:1 off the page leaves light text a very thin margin.

**Model 2: keep the fill bright, turn the text dark.**

| Product | What it does | Published values | Measured |
|---|---|---|---|
| VS Code, High Contrast Dark | Selection is bright yellow and the selected text turns black. Find matches are drawn as borders in the focus colour, not as fills. | `editor.selectionBackground` hcDark `#f3f518`, `editor.selectionForeground` hcDark `#000000`; `editor.findMatchBorder` and `findMatchHighlightBorder` = `contrastActiveBorder` = `focusBorder` hcDark `#F38518` (hcLight `#006BBD`). | Selection vs editor 14.20:1, text 17.89:1. Border on this studio's Ink card 6.42:1. |
| Material 2 dark theme (2019) | Accents in dark themes are "light (desaturated pastels) or bright"; use the 200–50 tones. The "on" colours default to white and black: dark text on a light accent. Surface `#121212`; body text must reach 4.5:1 on every elevation. | `#121212`, error `#CF6679`, on-colours `#FFFFFF` / `#000000`. | — |
| Material 3 primary role | The strong fill in the dark scheme is tone 80, with its text at tone 20. Contrast curve against the surface: 3:1 at the lowest level, 4.5:1 at standard (`ContrastCurve(3, 4.5, 7, 7)`). | Tones: primary 80, on-primary 20. | Fill vs surface about 10.9:1; text about 7.7:1 (computed from the tones). |
| Apple (HIG, Dark Mode and Color) | "The color palette in Dark Mode includes dimmer background colors and brighter foreground colors." System colours get brighter in dark, not darker (yellow `#FFCC00` → `#FFD600`). Minimum contrast 4.5:1; for custom colours "strive for a contrast ratio of 7:1". macOS draws a find result as a yellow "bubble" (`NSColor.findHighlightColor`). An app's accent colour customises its "selection highlighting". | The full system set, four variants each, in `propose.mjs`. | Apple dark yellow on this studio's Ink card 11.66:1; black text on it 14.87:1. |

**Model 3: tint text and fill together.** Apple Notes (iOS 18): "Both the text and the background turn the selected color", with no option for coloured fill and black text (MacRumors, 2024-06-11). No values published.

**No dark canvas at all.** Apple Pages keeps the document white in Dark Mode unless the writer picks a black template (Apple Community threads, found by search only; no first-party statement read). Its highlights never meet a dark page. Google Docs has no dark mode on desktop (corpus, 2026-08-27).

### 2.2 What this means for Katib Studio

- The studio follows Model 1 today (Notion's, by the record in `highlight-colors-in-dark-mode.md`). Model 1 has no published example that meets 3:1 and 4.5:1 together.
- Model 2 is what the high-contrast settings of VS Code and Apple, and both Material generations, do when contrast is the requirement. It changes how a highlight looks: a bright bar with dark words, like a paper highlighter.
- A third route keeps the dark wash and adds a line in the mark's own ink, the way VS Code's high-contrast theme draws find matches as borders. §3.3 measures it.
- In light mode, no product measured meets 3:1 with a pale highlighter. Word's yellow on this cream is 1.04:1, Notion's light washes 1.10–1.15:1. Meeting 3:1 on Paper means a stronger fill than any light-mode precedent uses.


## 3. Proposals, with sources and measured ratios

The owner's rule on colour holds here: no value below was chosen by this audit. Each is either a product's own published value, with its source, or a token the studio already ships. Where no published value meets the standard, that is said, with the nearest one. Which option to take is the owner's call; the look changes with each, and the highlight options change it most. The full measured tables, including the options that fail, are in Appendix A (`proposals.md`, made by `propose.mjs`).

### 3.1 The highlight on Ink (the owner's report)

**Why today's mechanism cannot get there.** Over the Ink card (luminance 0.0137), a wash reaches 3:1 at luminance 0.1412. Today's body ink `#ECEDF0` keeps 4.5:1 only on a wash up to luminance 0.1493. So a wash that keeps today's text must sit in a band 0.008 wide, and even at its best the text reads 4.69:1. Of every published colour gathered for this audit (Apple's full system set, Word's ECMA-376 palette, Notion's, Obsidian's, VS Code's), one sits in that band: VS Code's high-contrast-light focus blue `#006BBD`, at 3.01 / 4.67. No published six-colour set does. The guard's comment (`colorContrast.test.ts:417-420`) calls 3:1 "arithmetically out of reach" and the window "too thin to pin". Both are true only while the text stays `#ECEDF0`.

**Option A: a stronger fill, text turned white.** Apple's increased-contrast (light) system colours, with white text. White is Material's dark-theme "on" colour.

| Studio id | Wash | Source | Wash vs card | White text on it |
|---|---|---|---|---|
| red | `#E9152D` | Apple Red, Increased contrast (light) | 3.62 | 4.56 |
| yellow | `#A16A00` | Apple Yellow, Increased contrast (light) | 3.59 | 4.59 |
| green | `#008932` | Apple Green, Increased contrast (light) | 3.63 | 4.54 |
| teal | `#008198` | Apple Teal, Increased contrast (light) | 3.60 | 4.57 |
| blue | `#1E6EF4` | Apple Blue, Increased contrast (light) | 3.60 | 4.57 |
| purple | `#B02FC2` | Apple Purple, Increased contrast (light) | 3.16 | 5.21 |

With today's body ink instead of white, the same fills give text at 3.88–4.45:1, a fail. The yellow here is a dark amber, not a marker yellow. These are Apple's light-mode fills, used on a dark page; Apple does not publish them for that use.

**Option B: keep the highlight bright, turn the text dark.** Apple's dark-appearance system colours, with the studio's own dark ink `--w-ink-on-accent` (`#0B1214`) on top. This is Model 2 in §2.

| Studio id | Wash | Source | Wash vs card | `#0B1214` on it | `#000000` on it |
|---|---|---|---|---|---|
| red | `#FF4245` | Apple Red, Default (dark) | 4.80 | 5.51 | 6.12 |
| yellow | `#FFD600` | Apple Yellow, Default (dark) | 11.66 | 13.39 | 14.87 |
| green | `#30D158` | Apple Green, Default (dark) | 8.15 | 9.35 | 10.39 |
| teal | `#00D2E0` | Apple Teal, Default (dark) | 8.86 | 10.17 | 11.30 |
| blue | `#0091FF` | Apple Blue, Default (dark) | 5.09 | 5.85 | 6.49 |
| purple | `#DB34F2` | Apple Purple, Default (dark) | 4.54 | 5.21 | 5.79 |

Word's own ECMA-376 palette with black text passes for five of six (red 4.12 / 5.25, yellow 15.34 / 19.56, green 12.00 / 15.30, cyan 13.14 / 16.75, magenta 5.25 / 6.70) and fails for blue (`#0000FF`, 1.92 / 2.44).

**What either option needs beyond new token values.** `marks.css:401` sets `color: inherit` on a highlight, which is the Notion model the record chose (ADR 0087 addendum, register row 48). Both options need the text on a highlight to take a colour of its own (a new token, say `--w-ink-on-mark`: white for A, `#0B1214` for B), and that new token is the thing the guard should test. A Text colour word inside a highlight then needs a rule too: on the new fills a same-colour word reads 1.04–2.67:1. VS Code's high-contrast theme settles the same clash by letting the selection's text colour (`editor.selectionForeground` `#000000`) win over the code's own colours. Changing `color: inherit` reverses a recorded owner-era decision, so it needs the owner's word before it is built (ADR 0222 §2).

### 3.2 The highlight on Paper and on the hand-off page

Today 1.15–1.64:1 on the card, 1.17–1.64:1 on the white hand-off page. No light-mode precedent measured passes 3:1 with a pale wash (§2.2). The options:

- **Option A again**, the same six Apple fills with white text: 4.39–5.04:1 against the Paper card, 4.54–5.21:1 against white, text 4.54–5.21:1. One set then serves both themes and the hand-off page. It turns the Paper highlight from a pale wash into a solid band with white words.
- **Keep the body ink `#1C1B1A`** and pick per hue. Published values that pass both floors: red Apple Red, Default (light) `#FF383C` (3.45 / 4.82); blue Apple Blue, Default (light) `#0088FF` (3.40 / 4.89); purple Apple Purple, Default (dark) `#DB34F2` (3.51 / 4.74); green Notion's dark-mode green text colour `#4F9768` (3.41 / 4.88). **Yellow: none.** Nearest is Notion's dark-mode yellow text colour `#C19138` (2.75 / 6.04). **Teal: none.** Nearest is Apple Mint, Increased contrast (light) `#008575` (4.40 / 3.78). So a light highlight that keeps dark words cannot be a complete published set, and yellow, the highlighter colour, is the one that cannot be made.
- **The edge route**, next.

### 3.3 The edge route: keep the wash, add a line

VS Code's high-contrast themes draw a find match with a border (`editor.findMatchBorder` = `contrastActiveBorder`) rather than a fill alone. The same move here: keep each wash as it is and give it a 1–2px bottom edge in the studio's existing `--w-mark-*` text ink for that colour. The edge is then the indicator, and 1.4.11 is met by it. Measured against the card: Ink 5.01–9.60:1, Paper 5.46–7.16:1. The words keep today's ink. The cost is a new underline on a page whose underline styles are already spent (`marks.css` rungs 2–3c), so it needs a treatment that cannot be read as a link: a thicker bar under the whole run, flush to the wash, is the nearest thing to a real marker's edge. This is a mechanism, not a colour; it uses no new value.

### 3.4 The comment anchor

| Option | Theme | Value | Source | vs card | Text on it |
|---|---|---|---|---|---|
| Edge only, wash kept | Ink | `#E0A93E` | existing `--w-chart-4` | 7.78 | body ink, unchanged |
| Edge only, wash kept | Paper | `#8A5E00` | existing `--w-chart-4` | 5.52 | body ink, unchanged |
| Fill, dark text | Ink | `#FF9230` | Apple Orange, Default (dark) | 7.38 | `#000000` 9.41 |
| Fill, white text | Ink / Paper | `#C55300` | Apple Orange, Increased contrast (light) | 3.62 / 4.40 | `#FFFFFF` 4.55 |

A solid comment fill would compete with the writer's own highlights. The edge keeps the comment's quiet tint and adds the sign.

### 3.5 Selection, the held range, version additions

| Option | Theme | Value | Source | vs card | Text on it |
|---|---|---|---|---|---|
| The accent itself | Ink | `#E08A72` with `#0B1214` | existing `--w-accent-nile`, `--w-ink-on-accent`; Apple HIG: an app's accent colour customises its "selection highlighting" | 6.31 | 7.24 |
| The accent itself | Paper | `#A23B24` with `#FDFBF6` | the same two tokens | 6.37 | 6.37 |
| High-contrast selection | Ink | `#F3F518` with `#000000` | VS Code `editor.selectionBackground` / `selectionForeground`, hcDark | 14.03 | 17.89 |
| High-contrast selection | Paper | `#0F4A85` with `#FFFFFF` | VS Code, hcLight | 8.68 | 8.98 |

VS Code's ordinary selection colours fail on this studio's surfaces (`#264F78` 1.94:1 on the Ink card, `#ADD6FF` 1.47:1 on Paper). No ordinary (non-high-contrast) default selection measured reaches 3:1. The held range and version additions should then stop sharing the selection's look (§1.3), or take the same new value on purpose.

**The teleprompter's selection** (its own fixed stages, `base.css:127-128`): VS Code hcDark `#F3F518` with `#000000` on the dark stage (16.76 / 17.89); VS Code hcLight `#0F4A85` with white on the light stage (8.37 / 8.98). VS Code's ordinary dark selection `#264F78` reaches only 2.32:1 on the dark stage.

### 3.6 Find: every match

| Option | Theme | Value | Source | vs card |
|---|---|---|---|---|
| Ring | Ink | `#9DA0A9` | existing `--w-ink-faint` | 6.30 |
| Ring | Paper | `#6B665D` | existing `--w-ink-faint` | 5.51 |
| Ring | Ink | `#F38518` | VS Code `contrastActiveBorder`, hcDark (its find borders) | 6.42 |
| Ring | Paper | `#006BBD` | VS Code `contrastActiveBorder`, hcLight | 5.29 |

The current match keeps its accent ring (passes). A neutral ring for the other matches keeps the two told apart by colour and weight of line; VS Code's orange sits close to the terracotta and would blur that.

### 3.7 Field edges, wells and control edges

Measured on page / card / overlay / panel / sunken:

| Candidate | Source | Paper | Ink |
|---|---|---|---|
| `--w-line-control` today | `base.css:79`, `:252` | 2.51–2.62, **fail** | 4.04–4.39, pass |
| `--w-ink-faint` | existing token | 4.50–5.51, pass | 5.55–7.43, pass |
| Apple systemGray, Increased contrast | HIG: `#6C6C70` (light), `#AEAEB2` (dark) | 4.13–5.06, pass | 6.56–8.79, pass |
| Apple systemGray, Default | HIG: `#8E8E93` (both) | 2.58–3.15, **fail** on page, panel, sunken | 4.45–5.96, pass |
| VS Code `input.border` | Light / Dark Modern: `#CECECE` / `#3C3C3C` (1.57 / 1.49 on VS Code's own editors) | 1.24–1.52, fail | 1.32–1.76, fail |

For Paper's control edge and every field edge, the published value that meets the standard is Apple's systemGray, Increased contrast (light), `#6C6C70`; the nearest default, `#8E8E93`, falls short on three of five surfaces. For Ink, the existing `--w-line-control` already passes and can serve as the field edge. Wells and page-coloured fields pass once they carry that edge; the fill can stay as it is.

### 3.8 States a person must see

| Pair | Theme | Proposal | Source | Ratio |
|---|---|---|---|---|
| Selected tree row | Ink / Paper | accent fill with `--w-ink-on-accent` text | existing tokens; Apple HIG roles "Selected content background" and "Alternate selected control text" | 6.79 / 5.74 against the dock; text 7.24 / 6.37 |
| Menu and palette cursor row | Ink / Paper | the same | existing tokens; VS Code Light Modern does the same (`menu.selectionBackground` `#005FB8`, foreground `#ffffff`: 6.10 / 6.31 on Paper) | 5.56 / 6.37; text 7.24 / 6.37 |
| Pressed format button, pressed library filter, checked swatch | both | the accent edge the studio already uses for pressed chips and toggles (`editor.css:1599-1602`) | existing token | 6.31 / 6.37 |
| Location bar in the tree | Ink / Paper | `--w-ink-faint` in place of `--w-line-strong` | existing token | 6.78 / 4.97 |

### 3.9 Dimmed text

Draw dimmed text in `--w-ink-faint` instead of at 20–50% opacity: 6.30 (Ink) and 5.51 (Paper) on the card. The teleprompter already has its own quiet inks, `--w-tp-dark-ink-quiet` and `--w-tp-light-ink-quiet`, at 7.17 and 4.76; its focus dim can use them in place of 32%. For comparison, Material's dark-theme text opacities: 87% high emphasis, 60% medium, 38% disabled. On the Ink card, 60% white is 6.70:1 and 38% white 3.53:1; only disabled text may sit that low. Focus mode will look less dim than it does now; that is the price of the standard.

### 3.10 Paper yellow used as a line

Use the existing `--w-mark-yellow-ink` (`#6D6100`) for the collaborator caret, the version-history strike line and the author dot: 6.04:1 on the card, 4.94:1 on sunken, 5.45:1 on the dock.

### 3.11 Keep as-is and shot row (SC 1.4.1)

No colour fixes this; the two need different shapes. Of the four CSS underline styles, wavy is refused and the other three are taken. The writer's own underline is already told apart from the anchor rungs by thickness, so a thicker dashed line for one of the two is one way; a marker other than a line is another. That is a design decision for the owner.


## 4. Changes to `colorContrast.test.ts`

File: `apps/studio/src/shared/colorContrast.test.ts` (491 lines, read in full). What it guards today: the three ink roles on page, card, sunken and overlay and on three tints (4.5:1); `--w-ink-on-accent` and `--w-ink-on-status` on their grounds; `--w-chart-2` as text; the teleprompter's selection text; the press surface; body ink on the six washes (4.5:1); the focus ring on the four surfaces (3:1); and the Ink washes against the card at 2.4:1. What it does not see: every line token (its resolver throws on `rgb(… / a)`), the dock surface, anything written as a literal in a component stylesheet, and Paper's washes against anything.

### 4.1 The floors

1. **Name the two floors once, at the standard's numbers, and use them everywhere.**
   `const TEXT_MIN = 4.5 // WCAG 2.2 SC 1.4.3` and `const NON_TEXT_MIN = 3 // WCAG 2.2 SC 1.4.11`. Replace the literal `4.5` and `3` in the two `it.each` calls with them.
2. **Delete `WASH_DISTINCTNESS_MIN = 2.4`** (line 429) and its comment (402–428). The comment's three claims no longer hold: the floor is not a WCAG number; 3:1 is reachable (§3.1); and Paper's "exempt by mechanism" is not a rule WCAG has. Its test (477–490) becomes one `it.each(THEMES)` over both themes at `NON_TEXT_MIN`.
3. **Pin the floors**, so lowering one fails loudly: `it('floors are the standard’s own', () => expect([TEXT_MIN, NON_TEXT_MIN]).toEqual([4.5, 3]))`. It is cheap, and it is the check that would have stopped 2.4 landing.

### 4.2 The resolver

4. **Add an `rgb(r g b / a)` branch**, composited over the pair's own background, not over the card. Today `tokenHex` throws on every `--w-line-*` token, which is why no edge has ever been guarded. The srgb-over-card branch (lines 244–252) stays for the Paper washes, which really do sit on the card.

### 4.3 New and widened pairs

5. **Add `--w-surface-panel` to `SURFACES`** (line 320). The docks paint every type role, and the dock is the one surface the guard never checks (all pass today: Paper faint 4.97, Ink faint 6.78). The focus ring also lands on `--w-surface-ground` and, through the inset rings on rows, on `--w-accent-nile-tint`; add both to the ring's pairs.
6. **The highlight, both themes.**
   - `WASHES.map(bg => ({ fg: WASH_GROUND, bg }))` at `NON_TEXT_MIN`, in Paper and in Ink.
   - Keep `WASHES.map(bg => ({ fg: HIGHLIGHT_INK, bg }))` in `TEXT_PAIRS`, where `HIGHLIGHT_INK` is the token `marks.css` actually paints on a highlight: `--w-ink-primary` while `color: inherit` stands, the new `--w-ink-on-mark` if §3.1's option A or B is taken.
   - Run it red first: every Ink wash (2.60–2.68) and every Paper wash (1.15–1.64) fails at 3:1 today. That is the positive control the corpus entry asked for.
7. **Edges** at `NON_TEXT_MIN`: `--w-line-control` on every surface including sunken (fails in Paper today at 2.51–2.62), and whichever token field edges move to. `--w-line-hairline` and `--w-line-seam` stay unguarded on purpose: they are separators.
8. **State lines** at `NON_TEXT_MIN`: whatever token draws the tree's location bar, the pressed ring and the checked swatch ring (today `--w-line-strong`, 1.79–2.74:1) against the dock and the card.
9. **Marks that pass today but have no guard**:
   - the four underline inks `--w-chart-2`, `-3`, `-4`, `-6` on the card at `NON_TEXT_MIN` (5.46–7.78:1 today);
   - the six Text colours (`--w-mark-red`, `--w-mark-yellow-ink`, `-green`, `-teal`, `-blue`, `-purple`) on the card at `TEXT_MIN` (5.01–9.60:1 today);
   - the collaborator caret colours on the card at `NON_TEXT_MIN`, which catches Paper's `--w-mark-yellow` caret (1.56:1).
10. **The teleprompter's selection washes against their stages** at `NON_TEXT_MIN` (1.51 and 1.64 today): `{ fg: '--w-tp-dark-selection-bg', bg: '--w-tp-dark-surface' }` and the light pair.
11. **Fills written as literals in component sheets cannot be guarded until they are tokens.** Move these into `base.css` tokens and add each at `NON_TEXT_MIN` against the card: the comment tint (`marks.css:53`, and the resolved one at 60 if it is kept as a sign), the selection (`base.css:424` reads the shared tint; give it its own token), the find match's edge (`marks.css:142-143`), the held range (`canvas.css:742`), the version addition (`versionHistory.css:257`). The primary button's 13% hover (`controls.css:93`, `library.css:291`) is a literal too; as a hover it is not required, but ink on it is text, so add `--w-ink-primary` and `--w-ink-faint` on it at `TEXT_MIN` once it is a token.
12. **Dims.** The guard cannot read `opacity`. If focus mode, the thread filter, the teleprompter focus and receded preview labels move to `--w-ink-faint` or the teleprompter's quiet inks (§3.9), the existing faint pairs cover them. If they stay as opacity, add a comment naming them as known exceptions, dated, in `KNOWN_UNFIXED_TEXT_FAILURES`'s spirit, rather than silence.

### 4.4 Sketch

```ts
const TEXT_MIN = 4.5 // WCAG 2.2 SC 1.4.3
const NON_TEXT_MIN = 3 // WCAG 2.2 SC 1.4.11

const SURFACES = ['--w-surface-page', '--w-surface-card', '--w-surface-sunken', '--w-surface-overlay', '--w-surface-panel']
const WASH_GROUND = '--w-surface-card'
const HIGHLIGHT_INK = '--w-ink-primary' // becomes '--w-ink-on-mark' if the text on a highlight changes (§3.1)

const NON_TEXT_PAIRS: Pair[] = [
  ...WASHES.map((fg) => ({ fg, bg: WASH_GROUND })),
  ...['--w-line-control' /* , '--w-line-field' */].flatMap((fg) => SURFACES.map((bg) => ({ fg, bg }))),
  ...['--w-chart-2', '--w-chart-3', '--w-chart-4', '--w-chart-6'].map((fg) => ({ fg, bg: WASH_GROUND })),
  { fg: '--w-tp-dark-selection-bg', bg: '--w-tp-dark-surface' },
  { fg: '--w-tp-light-selection-bg', bg: '--w-tp-light-surface' },
  // once they are tokens: '--w-comment-wash', '--w-selection-bg', '--w-find-hit-edge', '--w-state-line' …
]

it('the floors are the standard’s own', () => expect([TEXT_MIN, NON_TEXT_MIN]).toEqual([4.5, 3]))
it.each(THEMES)('text clears 4.5:1 on every background it is painted on (%s)', (theme) => {
  expect(failingPairs(theme, TEXT_PAIRS, TEXT_MIN, KNOWN_UNFIXED_TEXT_FAILURES)).toEqual([])
})
it.each(THEMES)('marks, edges, states and the focus ring clear 3:1 (%s)', (theme) => {
  expect(failingPairs(theme, [...FOCUS_RING_PAIRS, ...NON_TEXT_PAIRS], NON_TEXT_MIN)).toEqual([])
})
```

### 4.5 Records the same change must rewrite

The ten rules of the record ask a contradiction to be fixed in the commit that finds it. These sentences go with the guard change:

- `warraq.css:282-293` (and the auto block's copy): "every one stands >= 2.6:1 off the manuscript ground". The code's floor is 2.4, and the standard's is 3.
- `base.css:73-78`: the control line "composites to >=3:1 against the card surface". In Paper it is 2.62.
- `colorContrast.test.ts:433-437` names Ink's faint ink as `#99958E` (fixed from `#97938C`), and `base.css:66` as `#97938C`; `base.css:287` ships `#9DA0A9`.
- `base.css:16-23` and `:270-275` say the vendored Nile teal "stands again" as the accent; the same file ships the restored terracotta at `:51-52` and `:295-296`.
- `docs/studio/research/highlight-colors-in-dark-mode.md`'s verdict (Model 1, Notion's) should gain a dated line pointing to this audit: Model 1 has no published example that meets 3:1 with 4.5:1 text.


## 5. Found along the way

1. **The floor in the brief, the token comment and the code disagree.** The brief and `warraq.css:291` say 2.6:1. The code says 2.4 (`colorContrast.test.ts:429`). The washes measure 2.60–2.68, so the 2.6 in the comment is the washes' own lowest value, not a floor.
2. **The `auto` block is dead, and would be broken if it ran.** `warraq.css:312-367` defines a dark palette for `[data-theme='auto']`. At equal specificity, `base.css`'s later `:root` rules win over it, so a dark-OS page stamped `auto` would get Paper's dock `#F3EFE6`, Paper's ground, Paper's terracotta `#A23B24`, Paper's faint ink and Paper's control line on dark surfaces: 79 failures, body ink on the docks at 1.02:1 (Appendix B). Nothing stamps `auto` today (`index.html:14-22`, `preferences.ts` `resolveTheme`). The file is vendored and says not to hand-edit; drop the block at the next re-vendor, or pin "never `auto`" in `apps/studio/src/app/firstPaintTheme.test.ts`.
3. **Arabic joins and translucent washes.** The corpus records that a translucent highlight over Arabic shows a dark patch at every letter join in Gecko and Blink (`research/arabic-script-standards-and-typography.md`, gap #221). Paper's washes are translucent (`color-mix(… transparent)`); Ink's are opaque. Every option in §3.1–3.2 is an opaque value, which removes that problem in Paper too.
4. **`marks.css:100-102` is stale.** It says `--w-chart-1` is "literally the accent's own value". The accent is now terracotta (`base.css:51`, `:295`); `--w-chart-1` is still the vendored teal (`warraq.css:118`, `:260`).
5. **If the selection becomes the solid accent, `::selection` must set `color` too.** `base.css:413-415` leaves `color` alone on purpose (the rule is at `:423-425`), which is right only while the selection is a pale tint.
6. **Microsoft Teams.** A search result pointed to a Microsoft 365 message-centre item about highlighted text in Teams' dark and high-contrast modes. The page returned 403, so it is not verified here and it gives no values.
7. **Apple's HIG can be read.** The colour research entry records Apple's HIG pages as unreadable by fetch. Each page's data is served as JSON at `developer.apple.com/tutorials/data/design/human-interface-guidelines/<page>.json`, and the system-colour swatches carry their RGB values in their alt text. That is how the Apple values here were read.
8. **The corpus has no entry for these values.** Apple's system colours, Word's ECMA-376 highlight palette, VS Code's editor defaults and Material 3's contrast curves are all first-party and all used above. This pass keeps them in `propose.mjs` and `pages/`. Per ADR 0159 and ADR 0222 §4, research lands in the corpus as evidence; that write belongs to the main session.

## 6. Sources

All read 2026-09-25. "Saved" names the copy in `contrast/pages/`.

**Standard**
- WCAG 2.2, W3C Recommendation: https://www.w3.org/TR/WCAG22/ (SC 1.4.1, 1.4.3, 1.4.11; the relative-luminance note on 0.04045 and 0.03928). Saved: `w3c-wcag22.html`.
- Understanding SC 1.4.11 Non-text Contrast: https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html (boundaries, states, inactive components, hover). Saved: `w3c-understanding-non-text-contrast.html`.

**Microsoft**
- "Try Dark Mode in Word", Ali Forelli, first published 2021-02-05 (moved to this address 2024-08-24): https://techcommunity.microsoft.com/blog/microsoft365insiderblog/try-dark-mode-in-word/4211941. Saved: `word-try-dark.html`.
- "Dark Mode in Word for Mac", Ali Forelli, first published 2021-05-06: https://techcommunity.microsoft.com/blog/microsoft365insiderblog/dark-mode-in-word-for-mac/4212071. Saved: `word-mac-dark.html`.
- "The journey of Dark Mode in Word", Ali Forelli, first published 2022-06-21: https://techcommunity.microsoft.com/blog/microsoft365insiderblog/the-journey-of-dark-mode-in-word/4215261. Saved: `word-dark-journey.html`.
- "Go Dark Mode and more on OneNote", Microsoft 365 blog, 2019-05-29: https://techcommunity.microsoft.com/blog/microsoft_365blog/go-dark-mode-and-more-on-onenote/653056. Saved: `onenote-dark.html`.
- Microsoft Q&A, Outlook, 2024-05-06: https://learn.microsoft.com/en-us/answers/questions/4651192/highlighting-is-so-dark-in-dark-mode-that-i-freque. Saved: `ms-qa-outlook-highlight-dark-4651192.html`.
- Microsoft Q&A, OneNote highlighters, 2020-06-12: https://learn.microsoft.com/en-us/answers/questions/5067166/highlighters-dont-show-up-in-dark-mode. Saved: `ms-qa-onenote-highlighters-dark-5067166.html`.
- Microsoft Q&A, OneNote highlighter pen, 2021-11-19: https://learn.microsoft.com/en-us/answers/questions/5126961/highlighter-pen-in-onenote-dark-mode. Saved: `ms-qa-onenote-highlighter-pen-5126961.html`.
- ECMA-376 Part 1, ST_HighlightColor (docx4java's reference copy): http://webapp.docx4java.org/OnlineDemo/ecma376/WordML/ST_HighlightColor.html. Saved: `ecma376-st-highlightcolor.html`. (Its certificate had expired; read over plain HTTP.)
- Not used: a Microsoft 365 message-centre item on Teams highlights, which returned 403 (§5, item 6).

**Apple**
- HIG Color, data JSON (system colours, four variants, updated 2025-06-09): https://developer.apple.com/tutorials/data/design/human-interface-guidelines/color.json. Saved: `apple-hig-color.json`. Page: https://developer.apple.com/design/human-interface-guidelines/color
- HIG Dark Mode: https://developer.apple.com/tutorials/data/design/human-interface-guidelines/dark-mode.json. Saved: `apple-hig-dark-mode.json`.
- HIG Accessibility: https://developer.apple.com/tutorials/data/design/human-interface-guidelines/accessibility.json. Saved: `apple-hig-accessibility.json`.
- NSColor `findHighlightColor`, `selectedTextBackgroundColor`, `textBackgroundColor`: https://developer.apple.com/tutorials/data/documentation/appkit/nscolor/findhighlightcolor.json and siblings. Saved: `apple-nscolor-*.json`.
- MacRumors, "iOS 18 Notes App Supports Colors for Highlighting Typed Text", Juli Clover, 2024-06-11: https://www.macrumors.com/2024/06/11/ios-18-notes-app-colors/. Saved: `macrumors-ios18-notes-colors.html`.
- Apple Community threads on Notes highlights (https://discussions.apple.com/thread/256101296) and Pages in Dark Mode (https://discussions.apple.com/thread/255539718): read through the fetch tool; direct download met a bot check, so no copy is kept. The Pages point rests on a search summary only.

**Notion, Obsidian**
- Notion colour table (third-party, updated 2026-07-07): https://matthiasfrank.de/en/notion-colors/. Saved: `notion-colors-matthiasfrank.html`.
- Obsidian developer docs, Colors: https://docs.obsidian.md/Reference/CSS+variables/Foundations/Colors. Saved: `obsidian-docs-colors.html` (a JS shell; the values were read through the fetch tool).
- Obsidian defaults, community Style Settings plugin, commit 8ecefa95: https://raw.githubusercontent.com/obsidian-community/obsidian-style-settings/main/obsidian-default-theme.css. Saved: `obsidian-style-settings-default-theme.css`.
- Obsidian Hub, Default Obsidian Theme Colors: https://publish.obsidian.md/hub/04+-+Guides,+Workflows,+&+Courses/Guides/Default+Obsidian+Theme+Colors. Saved: `obsidian-hub-default-theme-colors.html`.

**VS Code** (microsoft/vscode, main at 0af7cd09)
- `src/vs/platform/theme/common/colors/editorColors.ts`, `baseColors.ts`; `extensions/theme-defaults/themes/dark_modern.json`, `light_modern.json`, `dark_plus.json`, `dark_vs.json`, all at https://raw.githubusercontent.com/microsoft/vscode/main/…. Saved: `vscode-*.ts`, `vscode-*.json`.

**Material**
- Material Design 2, Dark theme, Wayback copy of 2019-06-01: https://web.archive.org/web/20190601id_/https://material.io/design/color/dark-theme.html. Saved: `m2-dark-theme-2019.html`.
- Material 3, material-color-utilities (material-foundation, main at 5b3618b1): `typescript/dynamiccolor/color_spec_2021.ts`, `contrast_curve.ts`, `material_dynamic_colors.ts`, `typescript/contrast/contrast.ts`, README. Saved: `mcu-*`.
- material-components-android `docs/theming/Dark.md`. Saved: `mdc-android-dark.md`.

**In the repository** (read, not changed): `packages/ui/src/tokens/warraq.css`, `packages/ui/src/base.css`, `packages/ui/src/type.css`, all 47 stylesheets under `packages/ui/src` and `apps/studio/src` (1,052 colour declarations extracted by `extract.mjs` into `decls.tsv`), `apps/studio/src/shared/colorContrast.test.ts`, `apps/studio/index.html`, `apps/studio/src/features/preferences/preferences.ts` and `PreferencesProvider.tsx`, `apps/studio/src/pages/editor/pulse.ts`, `packages/core/src/export.ts`, `packages/core/src/deliverableExports.ts`, `docs/studio/research/INDEX.md`, `highlight-colors-in-dark-mode.md`, `color-palettes-for-professional-creative-tools.md`, and the owner's colour memory.

**Files beside this audit** (`contrast/`): `extract.mjs` (every colour declaration), `measure.mjs` (the cascade and every pair; writes `pairs.json`, `pairs.md`, `tokens.md`, `summary.json`, `pairs-auto-dark-fails.md`), `propose.mjs` (the published values; writes `proposals.md`), `nearest.mjs` (the per-hue search that keeps each theme's text colour), `pages/`.


## Appendix A. Every published option, measured

Made by `propose.mjs`. Each table lists the published value, its source, the ratio against the surface it would sit on and the ratio of the text on it. Options that fail are kept, so the reason each proposal in §3 was chosen can be checked.

### A1. The highlight on the Ink (dark) theme

#### Today (for reference)

| Hue | Wash | Source | Wash vs card (needs 3:1) | Text | Text on wash (needs 4.5:1) | Both? |
|---|---|---|---|---|---|---|
| red | #924C46 | warraq.css:294-299 | 2.62 | #ECEDF0 | 5.36 | **no** |
| yellow | #686236 | warraq.css:294-299 | 2.66 | #ECEDF0 | 5.29 | **no** |
| green | #41684F | warraq.css:294-299 | 2.60 | #ECEDF0 | 5.41 | **no** |
| teal | #36696E | warraq.css:294-299 | 2.67 | #ECEDF0 | 5.27 | **no** |
| blue | #4D6086 | warraq.css:294-299 | 2.61 | #ECEDF0 | 5.38 | **no** |
| purple | #635D82 | warraq.css:294-299 | 2.68 | #ECEDF0 | 5.25 | **no** |

#### Option A: keep the text light, darken nothing: Apple's increased-contrast fills with white text

| Hue | Wash | Source | Wash vs card (needs 3:1) | Text | Text on wash (needs 4.5:1) | Both? |
|---|---|---|---|---|---|---|
| red | #E9152D | Apple red, Increased contrast (light) | 3.62 | #FFFFFF | 4.56 | yes |
| yellow | #A16A00 | Apple yellow, Increased contrast (light) | 3.59 | #FFFFFF | 4.59 | yes |
| green | #008932 | Apple green, Increased contrast (light) | 3.63 | #FFFFFF | 4.54 | yes |
| teal | #008198 | Apple teal, Increased contrast (light) | 3.60 | #FFFFFF | 4.57 | yes |
| blue | #1E6EF4 | Apple blue, Increased contrast (light) | 3.60 | #FFFFFF | 4.57 | yes |
| purple | #B02FC2 | Apple purple, Increased contrast (light) | 3.16 | #FFFFFF | 5.21 | yes |

#### Option A with the studio's own body ink instead of white

| Hue | Wash | Source | Wash vs card (needs 3:1) | Text | Text on wash (needs 4.5:1) | Both? |
|---|---|---|---|---|---|---|
| red | #E9152D | Apple red, Increased contrast (light) | 3.62 | #ECEDF0 | 3.89 | **no** |
| yellow | #A16A00 | Apple yellow, Increased contrast (light) | 3.59 | #ECEDF0 | 3.92 | **no** |
| green | #008932 | Apple green, Increased contrast (light) | 3.63 | #ECEDF0 | 3.88 | **no** |
| teal | #008198 | Apple teal, Increased contrast (light) | 3.60 | #ECEDF0 | 3.91 | **no** |
| blue | #1E6EF4 | Apple blue, Increased contrast (light) | 3.60 | #ECEDF0 | 3.91 | **no** |
| purple | #B02FC2 | Apple purple, Increased contrast (light) | 3.16 | #ECEDF0 | 4.45 | **no** |

#### Option B: keep the highlight bright, turn the text dark: Apple's dark-appearance colours with black text

| Hue | Wash | Source | Wash vs card (needs 3:1) | Text | Text on wash (needs 4.5:1) | Both? |
|---|---|---|---|---|---|---|
| red | #FF4245 | Apple red, Default (dark) | 4.80 | #000000 | 6.12 | yes |
| yellow | #FFD600 | Apple yellow, Default (dark) | 11.66 | #000000 | 14.87 | yes |
| green | #30D158 | Apple green, Default (dark) | 8.15 | #000000 | 10.39 | yes |
| teal | #00D2E0 | Apple teal, Default (dark) | 8.86 | #000000 | 11.30 | yes |
| blue | #0091FF | Apple blue, Default (dark) | 5.09 | #000000 | 6.49 | yes |
| purple | #DB34F2 | Apple purple, Default (dark) | 4.54 | #000000 | 5.79 | yes |

#### Option B with the studio's own dark ink (--w-ink-on-accent, #0B1214)

| Hue | Wash | Source | Wash vs card (needs 3:1) | Text | Text on wash (needs 4.5:1) | Both? |
|---|---|---|---|---|---|---|
| red | #FF4245 | Apple red, Default (dark) | 4.80 | #0B1214 | 5.51 | yes |
| yellow | #FFD600 | Apple yellow, Default (dark) | 11.66 | #0B1214 | 13.39 | yes |
| green | #30D158 | Apple green, Default (dark) | 8.15 | #0B1214 | 9.35 | yes |
| teal | #00D2E0 | Apple teal, Default (dark) | 8.86 | #0B1214 | 10.17 | yes |
| blue | #0091FF | Apple blue, Default (dark) | 5.09 | #0B1214 | 5.85 | yes |
| purple | #DB34F2 | Apple purple, Default (dark) | 4.54 | #0B1214 | 5.21 | yes |

#### Option B2: Word's own highlight palette (ECMA-376) with black text

| Hue | Wash | Source | Wash vs card (needs 3:1) | Text | Text on wash (needs 4.5:1) | Both? |
|---|---|---|---|---|---|---|
| red | #FF0000 | ECMA-376 red | 4.12 | #000000 | 5.25 | yes |
| yellow | #FFFF00 | ECMA-376 yellow | 15.34 | #000000 | 19.56 | yes |
| green | #00FF00 | ECMA-376 green | 12.00 | #000000 | 15.30 | yes |
| teal | #00FFFF | ECMA-376 cyan | 13.14 | #000000 | 16.75 | yes |
| blue | #0000FF | ECMA-376 blue | 1.92 | #000000 | 2.44 | **no** |
| purple | #FF00FF | ECMA-376 magenta | 5.25 | #000000 | 6.70 | yes |

#### Precedent check: Notion's dark highlight backgrounds, on Notion's own page and text

| Hue | Wash | Source | Wash vs card (needs 3:1) | Text | Text on wash (needs 4.5:1) | Both? |
|---|---|---|---|---|---|---|
| red | #332523 | Notion dark background | 1.20 | #D4D4D4 | 9.91 | **no** |
| yellow | #372E20 | Notion dark background | 1.32 | #D4D4D4 | 9.00 | **no** |
| green | #242B26 | Notion dark background | 1.21 | #D4D4D4 | 9.78 | **no** |
| blue | #1F282D | Notion dark background | 1.17 | #D4D4D4 | 10.12 | **no** |
| purple | #2A2430 | Notion dark background | 1.17 | #D4D4D4 | 10.17 | **no** |
| orange | #36291F | Notion dark background | 1.25 | #D4D4D4 | 9.48 | **no** |

#### Precedent check: Obsidian's default highlight, on Obsidian's own dark page and text

| Hue | Wash | Source | Wash vs card (needs 3:1) | Text | Text on wash (needs 4.5:1) | Both? |
|---|---|---|---|---|---|---|
| yellow | #FFFF0066 → #797913 | Obsidian --text-highlight-bg | 3.54 | #DCDDDE | 3.39 | **no** |

#### Precedent check: VS Code's find and selection colours, on VS Code's own dark editor and text

| Hue | Wash | Source | Wash vs card (needs 3:1) | Text | Text on wash (needs 4.5:1) | Both? |
|---|---|---|---|---|---|---|
| find (current) | #515C6A | editor.findMatchBackground, dark | 2.45 | #BBBBBB | 3.54 | **no** |
| find (others) | #EA5C0055 → #623314 | editor.findMatchHighlightBackground | 1.59 | #BBBBBB | 5.46 | **no** |
| selection | #264F78 | editor.selectionBackground, dark | 1.96 | #BBBBBB | 4.42 | **no** |
| selection (HC) | #F3F518 | editor.selectionBackground, hcDark (fg #000000) | 14.20 | #000000 | 17.89 | yes |

#### Precedent check: VS Code Dark Modern's current find match

| Hue | Wash | Source | Wash vs card (needs 3:1) | Text | Text on wash (needs 4.5:1) | Both? |
|---|---|---|---|---|---|---|
| find (current) | #9E6A03 | dark_modern.json editor.findMatchBackground | 3.55 | #CCCCCC | 2.90 | **no** |

**The window.** Over the Ink card (luminance 0.0137), a wash reaches 3:1 at luminance 0.1412 or more. The studio's body ink (#ECEDF0, luminance 0.8469) keeps 4.5:1 on a wash up to luminance 0.1493. So a wash that keeps today's body ink must sit between 0.1412 and 0.1493, and even at the bottom of that band the text reads only 4.69:1. With white text the band widens to 0.1412–0.1833.

Published colours in the body-ink window: VS Code focusHcLight #006BBD (3.01 / 4.67).

Published colours in the white-text window: Apple red lightIC #E9152D (card 3.62, white 4.56); Apple orange lightIC #C55300 (card 3.62, white 4.55); Apple yellow lightIC #A16A00 (card 3.59, white 4.59); Apple green lightIC #008932 (card 3.63, white 4.54); Apple mint lightIC #008575 (card 3.62, white 4.55); Apple teal lightIC #008198 (card 3.60, white 4.57); Apple cyan lightIC #007EAE (card 3.60, white 4.57); Apple blue lightIC #1E6EF4 (card 3.60, white 4.57); Apple indigo lightDefault #6155F5 (card 3.24, white 5.09); Apple purple lightIC #B02FC2 (card 3.16, white 5.21); Apple pink lightIC #E7124D (card 3.60, white 4.57); Apple brown lightIC #956D51 (card 3.60, white 4.58); Apple gray lightIC #6C6C70 (card 3.15, white 5.23); ECMA-376 darkCyan #008080 (card 3.45, white 4.77); ECMA-376 darkGreen #008000 (card 3.21, white 5.14); VS Code findDarkModern #9E6A03 (card 3.54, white 4.65); VS Code focusHcLight #006BBD (card 3.01, white 5.47); VS Code focusDarkModern #0078D4 (card 3.64, white 4.53).

### A2. The highlight on Paper (and the hand-off page)

#### Today (for reference)

| Hue | Wash | Source | Wash vs card (needs 3:1) | Text | Text on wash (needs 4.5:1) | Both? |
|---|---|---|---|---|---|---|
| red | #E3BFB9 | warraq.css:156-161 over the card | 1.64 | #1C1B1A | 10.17 | **no** |
| yellow | #F7EDAC | warraq.css:156-161 over the card | 1.15 | #1C1B1A | 14.47 | **no** |
| green | #BFD0BF | warraq.css:156-161 over the card | 1.56 | #1C1B1A | 10.64 | **no** |
| teal | #BFD2D0 | warraq.css:156-161 over the card | 1.52 | #1C1B1A | 10.93 | **no** |
| blue | #C3CEE0 | warraq.css:156-161 over the card | 1.54 | #1C1B1A | 10.83 | **no** |
| purple | #D7D2E2 | warraq.css:156-161 over the card | 1.43 | #1C1B1A | 11.63 | **no** |

#### Option A on Paper: the same Apple increased-contrast fills with white text

| Hue | Wash | Source | Wash vs card (needs 3:1) | Text | Text on wash (needs 4.5:1) | Both? |
|---|---|---|---|---|---|---|
| red | #E9152D | Apple red, Increased contrast (light) | 4.40 | #FFFFFF | 4.56 | yes |
| yellow | #A16A00 | Apple yellow, Increased contrast (light) | 4.44 | #FFFFFF | 4.59 | yes |
| green | #008932 | Apple green, Increased contrast (light) | 4.39 | #FFFFFF | 4.54 | yes |
| teal | #008198 | Apple teal, Increased contrast (light) | 4.42 | #FFFFFF | 4.57 | yes |
| blue | #1E6EF4 | Apple blue, Increased contrast (light) | 4.42 | #FFFFFF | 4.57 | yes |
| purple | #B02FC2 | Apple purple, Increased contrast (light) | 5.04 | #FFFFFF | 5.21 | yes |

#### Option B on Paper: Apple's light-appearance colours with the body ink

| Hue | Wash | Source | Wash vs card (needs 3:1) | Text | Text on wash (needs 4.5:1) | Both? |
|---|---|---|---|---|---|---|
| red | #FF383C | Apple red, Default (light) | 3.45 | #1C1B1A | 4.82 | yes |
| yellow | #FFCC00 | Apple yellow, Default (light) | 1.46 | #1C1B1A | 11.37 | **no** |
| green | #34C759 | Apple green, Default (light) | 2.15 | #1C1B1A | 7.75 | **no** |
| teal | #00C3D0 | Apple teal, Default (light) | 2.09 | #1C1B1A | 7.96 | **no** |
| blue | #0088FF | Apple blue, Default (light) | 3.40 | #1C1B1A | 4.89 | yes |
| purple | #CB30E0 | Apple purple, Default (light) | 4.03 | #1C1B1A | 4.13 | **no** |

#### Option B2 on Paper: Word's ECMA-376 highlight palette with the body ink

| Hue | Wash | Source | Wash vs card (needs 3:1) | Text | Text on wash (needs 4.5:1) | Both? |
|---|---|---|---|---|---|---|
| red | #FF0000 | ECMA-376 red | 3.87 | #1C1B1A | 4.30 | **no** |
| yellow | #FFFF00 | ECMA-376 yellow | 1.04 | #1C1B1A | 16.02 | **no** |
| green | #00FF00 | ECMA-376 green | 1.33 | #1C1B1A | 12.53 | **no** |
| teal | #00FFFF | ECMA-376 cyan | 1.21 | #1C1B1A | 13.72 | **no** |
| blue | #0000FF | ECMA-376 blue | 8.31 | #FFFFFF | 8.59 | yes |
| purple | #FF00FF | ECMA-376 magenta | 3.03 | #1C1B1A | 5.48 | yes |

#### Precedent check: Notion's light highlight backgrounds on white

| Hue | Wash | Source | Wash vs card (needs 3:1) | Text | Text on wash (needs 4.5:1) | Both? |
|---|---|---|---|---|---|---|
| red | #FAECEC | Notion light background | 1.15 | #373530 | 10.66 | **no** |
| yellow | #FAF3DD | Notion light background | 1.11 | #373530 | 11.04 | **no** |
| green | #EEF3ED | Notion light background | 1.12 | #373530 | 10.90 | **no** |
| blue | #E9F3F7 | Notion light background | 1.13 | #373530 | 10.87 | **no** |
| purple | #F6F3F8 | Notion light background | 1.10 | #373530 | 11.14 | **no** |

#### The hand-off page with Option A

| Hue | Wash | Source | Wash vs card (needs 3:1) | Text | Text on wash (needs 4.5:1) | Both? |
|---|---|---|---|---|---|---|
| red | #E9152D | Apple red, Increased contrast (light) | 4.56 | #FFFFFF | 4.56 | yes |
| yellow | #A16A00 | Apple yellow, Increased contrast (light) | 4.59 | #FFFFFF | 4.59 | yes |
| green | #008932 | Apple green, Increased contrast (light) | 4.54 | #FFFFFF | 4.54 | yes |
| teal | #008198 | Apple teal, Increased contrast (light) | 4.57 | #FFFFFF | 4.57 | yes |
| blue | #1E6EF4 | Apple blue, Increased contrast (light) | 4.57 | #FFFFFF | 4.57 | yes |
| purple | #B02FC2 | Apple purple, Increased contrast (light) | 5.21 | #FFFFFF | 5.21 | yes |

### A3. The edge route: the highlight keeps its wash and gains a line in the mark's own ink

VS Code's high-contrast themes draw a find match as a border (`editor.findMatchBorder` = `contrastActiveBorder`) and not only as a fill. The same route here uses the studio's existing `--w-mark-*` text inks, which already pass as text on the card:

| Theme | Hue | Mark ink (existing token) | vs card | vs its own wash |
|---|---|---|---|---|
| ink | red | #E06A5C | 5.01 | 1.91 |
| ink | yellow | #D9C750 | 9.60 | 3.61 |
| ink | green | #66B27A | 6.44 | 2.48 |
| ink | teal | #4FB3B8 | 6.65 | 2.49 |
| ink | blue | #7DA2E8 | 6.44 | 2.46 |
| ink | purple | #A99BE0 | 6.63 | 2.47 |
| paper | red | #A6342A | 6.45 | 3.95 |
| paper | yellow | #6D6100 | 6.04 | 5.26 |
| paper | green | #2E6B3F | 6.17 | 3.95 |
| paper | teal | #0E5F63 | 7.16 | 4.71 |
| paper | blue | #2E5AA8 | 6.46 | 4.21 |
| paper | purple | #6B5CA8 | 5.46 | 3.82 |

### A4. Comment, selection, find and version additions

#### Comment anchor (amber today)

| Use | Theme | Value | Source | Against | Ratio | Needs | Text on it | Text ratio |
|---|---|---|---|---|---|---|---|---|
| open comment | ink | #C55300 | Apple orange, IC (light) | #1D1F25 (card) | 3.62 | 3 | #FFFFFF | 4.55 |
| open comment | ink | #FF9230 | Apple orange, Default (dark) | #1D1F25 (card) | 7.38 | 3 | #000000 | 9.41 |
| open comment | ink | #9E6A03 | VS Code Dark Modern find match (amber) | #1D1F25 (card) | 3.54 | 3 | #ECEDF0 | 3.97 |
| open comment | paper | #C55300 | Apple orange, IC (light) | #FDFBF6 (card) | 4.40 | 3 | #FFFFFF | 4.55 |
| open comment | paper | #A16A00 | Apple yellow, IC (light) | #FDFBF6 (card) | 4.44 | 3 | #FFFFFF | 4.59 |
| open comment, edge only | ink | #E0A93E | existing --w-chart-4 (Ink) as a line | #1D1F25 (card) | 7.78 | 3 | — | — |
| open comment, edge only | paper | #8A5E00 | existing --w-chart-4 (Paper) as a line | #FDFBF6 (card) | 5.52 | 3 | — | — |

#### Text selection, held range and version additions (accent tint today)

| Use | Theme | Value | Source | Against | Ratio | Needs | Text on it | Text ratio |
|---|---|---|---|---|---|---|---|---|
| selection | ink | #E08A72 | existing --w-accent-nile; Apple HIG: the accent colour customises "selection highlighting" | #1D1F25 (card) | 6.31 | 3 | #0B1214 | 7.24 |
| selection | paper | #A23B24 | existing --w-accent-nile (same precedent) | #FDFBF6 (card) | 6.37 | 3 | #FDFBF6 | 6.37 |
| selection | ink | #264F78 | VS Code editor.selectionBackground, dark | #1D1F25 (card) | 1.94 | 3 | #ECEDF0 | 7.26 |
| selection | paper | #ADD6FF | VS Code editor.selectionBackground, light | #FDFBF6 (card) | 1.47 | 3 | #1C1B1A | 11.33 |
| selection | ink | #F3F518 | VS Code selection, hcDark (+ fg #000000) | #1D1F25 (card) | 14.03 | 3 | #000000 | 17.89 |
| selection | paper | #0F4A85 | VS Code selection, hcLight (+ fg white) | #FDFBF6 (card) | 8.68 | 3 | #FFFFFF | 8.98 |
| selection | ink | #1E6EF4 | Apple blue, IC (light) | #1D1F25 (card) | 3.60 | 3 | #FFFFFF | 4.57 |
| selection | paper | #1E6EF4 | Apple blue, IC (light) | #FDFBF6 (card) | 4.42 | 3 | #FFFFFF | 4.57 |

#### Teleprompter selection (its own fixed stages)

| Use | Theme | Value | Source | Against | Ratio | Needs | Text on it | Text ratio |
|---|---|---|---|---|---|---|---|---|
| dark stage | both | #F3F518 | VS Code selection, hcDark (+ fg #000000) | #0B0B0C (--w-tp-dark-surface) | 16.76 | 3 | #000000 | 17.89 |
| dark stage | both | #264F78 | VS Code selection, dark | #0B0B0C (--w-tp-dark-surface) | 2.32 | 3 | #F5F5F4 | 7.79 |
| light stage | both | #0F4A85 | VS Code selection, hcLight (+ fg white) | #F7F7F5 (--w-tp-light-surface) | 8.37 | 3 | #FFFFFF | 8.98 |
| light stage | both | #ADD6FF | VS Code selection, light | #F7F7F5 (--w-tp-light-surface) | 1.41 | 3 | #131313 | 12.24 |

#### Find: every match (sunken fill and hairline ring today)

| Use | Theme | Value | Source | Against | Ratio | Needs | Text on it | Text ratio |
|---|---|---|---|---|---|---|---|---|
| ring | ink | #F38518 | VS Code contrastActiveBorder, hcDark (find borders) | #1D1F25 (card) | 6.42 | 3 | — | — |
| ring | paper | #006BBD | VS Code contrastActiveBorder, hcLight (find borders) | #FDFBF6 (card) | 5.29 | 3 | — | — |
| ring | ink | #9DA0A9 | existing --w-ink-faint as the ring | #1D1F25 (card) | 6.30 | 3 | — | — |
| ring | paper | #6B665D | existing --w-ink-faint as the ring | #FDFBF6 (card) | 5.51 | 3 | — | — |
| fill | ink | #9E6A03 | VS Code Dark Modern find match | #1D1F25 (card) | 3.54 | 3 | #ECEDF0 | 3.97 |
| fill | ink | #EA5C0055 → #613319 | VS Code findMatchHighlightBackground | #1D1F25 (card) | 1.57 | 3 | #ECEDF0 | 8.99 |
| fill | paper | #EA5C0055 → #F7C6A4 | VS Code findMatchHighlightBackground | #FDFBF6 (card) | 1.50 | 3 | #1C1B1A | 11.11 |
| fill | paper | #A8AC94 | VS Code findMatchBackground, light | #FDFBF6 (card) | 2.26 | 3 | #1C1B1A | 7.37 |

### A5. Field edges, control edges and state lines

| Candidate | Source | Theme | page | card | overlay | panel | sunken | Meets 3:1 on all? |
|---|---|---|---|---|---|---|---|---|
| --w-line-control today | base.css:79 / :252 | paper (#1C1B1A6B) | 2.59 | 2.62 | 2.62 | 2.57 | 2.51 | **no** |
| --w-line-control today | base.css:79 / :252 | ink (#FFFFFF70) | 4.39 | 4.23 | 4.04 | 4.32 | 4.35 | yes |
| --w-line-strong today | warraq.css | paper (#1C1B1A47) | 1.81 | 1.82 | 1.82 | 1.80 | 1.79 | **no** |
| --w-line-strong today | warraq.css | ink (#FFFFFF4D) | 2.69 | 2.74 | 2.69 | 2.73 | 2.64 | **no** |
| --w-ink-faint (existing) | base.css:70 / :287 | paper (#6B665D) | 5.14 | 5.51 | 5.51 | 4.97 | 4.50 | yes |
| --w-ink-faint (existing) | base.css:70 / :287 | ink (#9DA0A9) | 7.22 | 6.30 | 5.55 | 6.78 | 7.43 | yes |
| --w-ink-secondary (existing) | warraq.css | paper (#5C574E) | 6.47 | 6.93 | 6.93 | 6.25 | 5.67 | yes |
| --w-ink-secondary (existing) | warraq.css | ink (#A9ABB4) | 8.25 | 7.19 | 6.34 | 7.74 | 8.49 | yes |
| Apple systemGray | HIG, Default (light) / Default (dark) | paper (#8E8E93) | 2.94 | 3.15 | 3.15 | 2.84 | 2.58 | **no** |
| Apple systemGray | HIG, Default (light) / Default (dark) | ink (#8E8E93) | 5.79 | 5.05 | 4.45 | 5.44 | 5.96 | yes |
| Apple systemGray, increased contrast | HIG, IC (light) / IC (dark) | paper (#6C6C70) | 4.72 | 5.06 | 5.06 | 4.56 | 4.13 | yes |
| Apple systemGray, increased contrast | HIG, IC (light) / IC (dark) | ink (#AEAEB2) | 8.54 | 7.45 | 6.56 | 8.02 | 8.79 | yes |
| Apple systemGray2 | HIG, Default (light) / Default (dark) | paper (#AEAEB2) | 2.00 | 2.14 | 2.14 | 1.93 | 1.75 | **no** |
| Apple systemGray2 | HIG, Default (light) / Default (dark) | ink (#636366) | 3.15 | 2.75 | 2.42 | 2.96 | 3.25 | **no** |
| VS Code input.border | light_modern.json / dark_modern.json | paper (#CECECE) | 1.42 | 1.52 | 1.52 | 1.37 | 1.24 | **no** |
| VS Code input.border | light_modern.json / dark_modern.json | ink (#3C3C3C) | 1.71 | 1.49 | 1.32 | 1.61 | 1.76 | **no** |

Hex with a fourth byte is the token's own alpha (0x6B = 42%, 0x47 = 28%, 0x70 = 44%, 0x4D = 30%), composited over each surface.

### A6. Selected rows and the keyboard cursor in menus

#### Selected tree row, current menu/palette row, pressed filter and format buttons

| Use | Theme | Value | Source | Against | Ratio | Needs | Text on it | Text ratio |
|---|---|---|---|---|---|---|---|---|
| selected tree row | ink | #E08A72 | existing accent; Apple HIG "Selected content background" / "Selected menu item" roles | #17181D (panel) | 6.79 | 3 | #0B1214 | 7.24 |
| selected tree row | paper | #A23B24 | existing accent (same roles) | #F3EFE6 (panel) | 5.74 | 3 | #FDFBF6 | 6.37 |
| menu cursor row | ink | #E08A72 | existing accent | #262933 (overlay) | 5.56 | 3 | #0B1214 | 7.24 |
| menu cursor row | paper | #A23B24 | existing accent | #FDFBF6 (overlay) | 6.37 | 3 | #FDFBF6 | 6.37 |
| menu cursor row | ink | #0078D4 | VS Code Dark Modern menu.selectionBackground #0078d4 | #262933 (overlay) | 3.20 | 3 | #FFFFFF | 4.53 |
| menu cursor row | paper | #005FB8 | VS Code Light Modern menu.selectionBackground (+ fg #ffffff) | #FDFBF6 (overlay) | 6.10 | 3 | #FFFFFF | 6.31 |
| pressed button edge | ink | #E08A72 | existing accent edge (the studio's own pressed idiom, editor.css:1599) | #1D1F25 (card) | 6.31 | 3 | — | — |
| pressed button edge | paper | #A23B24 | existing accent edge (same idiom) | #FDFBF6 (card) | 6.37 | 3 | — | — |
| location bar | ink | #9DA0A9 | existing --w-ink-faint | #17181D (panel) | 6.78 | 3 | — | — |
| location bar | paper | #6B665D | existing --w-ink-faint | #F3EFE6 (panel) | 4.97 | 3 | — | — |
| yellow caret, strike, dot | paper | #6D6100 | existing --w-mark-yellow-ink | #FDFBF6 (card) | 6.04 | 3 | — | — |

### A7. Dimmed text (focus mode, thread filter, teleprompter focus, receded preview label)

#### Draw the dimmed text in the existing faint ink instead of at an opacity

| Use | Theme | Value | Source | Against | Ratio | Needs | Text on it | Text ratio |
|---|---|---|---|---|---|---|---|---|
| focus mode / thread filter | ink | #9DA0A9 | existing --w-ink-faint | #1D1F25 (card) | 6.30 | 4.5 | — | — |
| focus mode / thread filter | paper | #6B665D | existing --w-ink-faint | #FDFBF6 (card) | 5.51 | 4.5 | — | — |
| teleprompter focus | both | #F5F5F49E → #9C9C9C | existing --w-tp-dark-ink-quiet (62%) | #0B0B0C (dark stage) | 7.17 | 4.5 | — | — |
| teleprompter focus | both | #13131399 → #6E6E6D | existing --w-tp-light-ink-quiet (60%) | #F7F7F5 (light stage) | 4.76 | 4.5 | — | — |
| receded preview label | ink | #9DA0A9 | existing --w-ink-faint on its card plate | #1D1F25 (card) | 6.30 | 4.5 | — | — |
| receded preview label | paper | #6B665D | existing --w-ink-faint on its card plate | #FDFBF6 (card) | 5.51 | 4.5 | — | — |

Material 2's own dark-theme text opacities for comparison: 87% high emphasis, 60% medium, 38% disabled (only disabled text is exempt).

Material's 60% white over the Ink card: 6.70:1; 38% white: 3.53:1.



## Appendix B. The unreachable `auto` dark theme

What a dark-OS page would look like if `data-theme='auto'` were ever stamped (§5, item 2). Nothing in the app stamps it today, so none of these rows counts in the totals above. 79 of 159 required pairs fail. Only the failures are listed.

| What | Foreground | Background | Ratio | Criterion | Result |
|---|---|---|---|---|---|
| ink-primary on panel (the docks) | #ECEDF0 | #F3EFE6 | 1.02 | 1.4.3 (4.5:1) | **FAIL** |
| ink-secondary on panel (the docks) | #A9ABB4 | #F3EFE6 | 2.00 | 1.4.3 (4.5:1) | **FAIL** |
| ink-faint on page | #6B665D | #101114 | 3.31 | 1.4.3 (4.5:1) | **FAIL** |
| ink-faint on card (the manuscript) | #6B665D | #1D1F25 | 2.89 | 1.4.3 (4.5:1) | **FAIL** |
| ink-faint on sunken (wells, hover rows, chips) | #6B665D | #0C0D10 | 3.41 | 1.4.3 (4.5:1) | **FAIL** |
| ink-faint on overlay (menus, windows, tooltips) | #6B665D | #262933 | 2.55 | 1.4.3 (4.5:1) | **FAIL** |
| ink-faint on accent tint (selection, pressed, primary button) | #6B665D | #2D2427 | 2.64 | 1.4.3 (4.5:1) | **FAIL** |
| ink-faint on accent tint 13% (primary button hover) | #6B665D | #2E2427 | 2.64 | 1.4.3 (4.5:1) | **FAIL** |
| ink-faint on block tint (remove/danger hover) | #6B665D | #33292D | 2.46 | 1.4.3 (4.5:1) | **FAIL** |
| ink-faint on warn tint (packaging cover zone) | #6B665D | #312E2B | 2.37 | 1.4.3 (4.5:1) | **FAIL** |
| accent text on page | #A23B24 | #101114 | 2.87 | 1.4.3 (4.5:1) | **FAIL** |
| accent text on card (the manuscript) | #A23B24 | #1D1F25 | 2.50 | 1.4.3 (4.5:1) | **FAIL** |
| accent text on sunken (wells, hover rows, chips) | #A23B24 | #0C0D10 | 2.95 | 1.4.3 (4.5:1) | **FAIL** |
| accent text on overlay (menus, windows, tooltips) | #A23B24 | #262933 | 2.20 | 1.4.3 (4.5:1) | **FAIL** |
| accent text on accent tint (selection, pressed, primary button) | #A23B24 | #2D2427 | 2.29 | 1.4.3 (4.5:1) | **FAIL** |
| accent hover text on card | #8A3120 | #1D1F25 | 1.99 | 1.4.3 (4.5:1) | **FAIL** |
| ink-on-accent on the solid accent | #0B1214 | #A23B24 | 2.87 | 1.4.3 (4.5:1) | **FAIL** |
| ink-on-accent on the accent hover | #0B1214 | #8A3120 | 2.29 | 1.4.3 (4.5:1) | **FAIL** |
| status-block text on panel (the docks) | #E97264 | #F3EFE6 | 2.59 | 1.4.3 (4.5:1) | **FAIL** |
| status-warn text on panel (the docks) | #E0A93E | #F3EFE6 | 1.85 | 1.4.3 (4.5:1) | **FAIL** |
| status-pass text on panel (the docks) | #66B27A | #F3EFE6 | 2.23 | 1.4.3 (4.5:1) | **FAIL** |
| red highlight against the manuscript | #924C46 | #1D1F25 | 2.62 | 1.4.11 (3:1) | **FAIL** |
| yellow highlight against the manuscript | #686236 | #1D1F25 | 2.66 | 1.4.11 (3:1) | **FAIL** |
| green highlight against the manuscript | #41684F | #1D1F25 | 2.60 | 1.4.11 (3:1) | **FAIL** |
| teal highlight against the manuscript | #36696E | #1D1F25 | 2.67 | 1.4.11 (3:1) | **FAIL** |
| blue highlight against the manuscript | #4D6086 | #1D1F25 | 2.61 | 1.4.11 (3:1) | **FAIL** |
| purple highlight against the manuscript | #635D82 | #1D1F25 | 2.68 | 1.4.11 (3:1) | **FAIL** |
| Text colour red inside a red highlight | #E06A5C | #924C46 | 1.91 | 1.4.3 (4.5:1) | **FAIL** |
| Text colour yellow inside a yellow highlight | #D9C750 | #686236 | 3.61 | 1.4.3 (4.5:1) | **FAIL** |
| Text colour green inside a green highlight | #66B27A | #41684F | 2.48 | 1.4.3 (4.5:1) | **FAIL** |
| Text colour teal inside a teal highlight | #4FB3B8 | #36696E | 2.49 | 1.4.3 (4.5:1) | **FAIL** |
| Text colour blue inside a blue highlight | #7DA2E8 | #4D6086 | 2.46 | 1.4.3 (4.5:1) | **FAIL** |
| Text colour purple inside a purple highlight | #A99BE0 | #635D82 | 2.47 | 1.4.3 (4.5:1) | **FAIL** |
| open comment tint against the manuscript | #3C3529 | #1D1F25 | 1.36 | 1.4.11 (3:1) | **FAIL** |
| selection against the manuscript | #2D2427 | #1D1F25 | 1.09 | 1.4.11 (3:1) | **FAIL** |
| teleprompter dark: selection against its stage | #313132 | #0B0B0C | 1.51 | 1.4.11 (3:1) | **FAIL** |
| teleprompter light: selection against its stage | #C3C3C2 | #F7F7F5 | 1.64 | 1.4.11 (3:1) | **FAIL** |
| selected block outline (image, divider) on card | #A23B24 | #1D1F25 | 2.50 | 1.4.11 (3:1) | **FAIL** |
| every match: fill against the manuscript | #0C0D10 | #1D1F25 | 1.18 | 1.4.11 (3:1) | **FAIL** |
| every match: 1px ring against the manuscript | #3D3E44 | #1D1F25 | 1.55 | 1.4.11 (3:1) | **FAIL** |
| current match: accent ring against the manuscript | #A23B24 | #1D1F25 | 2.50 | 1.4.11 (3:1) | **FAIL** |
| current match: accent ring against every-match fill | #A23B24 | #0C0D10 | 2.95 | 1.4.11 (3:1) | **FAIL** |
| held range (tint) against the manuscript | #2D2427 | #1D1F25 | 1.09 | 1.4.11 (3:1) | **FAIL** |
| Shorts mark chip, pressed: accent edge against the manuscript | #A23B24 | #1D1F25 | 2.50 | 1.4.11 (3:1) | **FAIL** |
| heading rule with a marker (accent) on card | #A23B24 | #1D1F25 | 2.50 | 1.4.11 (3:1) | **FAIL** |
| version compare: added text wash (accent 16%) against the manuscript | #322325 | #1D1F25 | 1.10 | 1.4.11 (3:1) | **FAIL** |
| focus ring on page | #A23B24 | #101114 | 2.87 | 1.4.11 (3:1) | **FAIL** |
| focus ring on card (the manuscript) | #A23B24 | #1D1F25 | 2.50 | 1.4.11 (3:1) | **FAIL** |
| focus ring on sunken (wells, hover rows, chips) | #A23B24 | #0C0D10 | 2.95 | 1.4.11 (3:1) | **FAIL** |
| focus ring on overlay (menus, windows, tooltips) | #A23B24 | #262933 | 2.20 | 1.4.11 (3:1) | **FAIL** |
| focus ring on accent tint (selection, pressed, primary button) | #A23B24 | #2D2427 | 2.29 | 1.4.11 (3:1) | **FAIL** |
| control border (line-control) on page | #151517 | #101114 | 1.04 | 1.4.11 (3:1) | **FAIL** |
| control border (line-control) on card (the manuscript) | #1D1D20 | #1D1F25 | 1.02 | 1.4.11 (3:1) | **FAIL** |
| control border (line-control) on overlay (menus, windows, tooltips) | #222329 | #262933 | 1.08 | 1.4.11 (3:1) | **FAIL** |
| control border (line-control) on panel (the docks) | #999690 | #F3EFE6 | 2.57 | 1.4.11 (3:1) | **FAIL** |
| control border (line-control) on sunken (wells, hover rows, chips) | #131314 | #0C0D10 | 1.05 | 1.4.11 (3:1) | **FAIL** |
| field bottom line / field edge (line-hairline) on card (the manuscript) | #3D3E44 | #1D1F25 | 1.55 | 1.4.11 (3:1) | **FAIL** |
| field bottom line / field edge (line-hairline) on overlay (menus, windows, tooltips) | #444750 | #262933 | 1.56 | 1.4.11 (3:1) | **FAIL** |
| field bottom line / field edge (line-hairline) on panel (the docks) | #F5F1EA | #F3EFE6 | 1.02 | 1.4.11 (3:1) | **FAIL** |
| field bottom line / field edge (line-hairline) on page | #313235 | #101114 | 1.47 | 1.4.11 (3:1) | **FAIL** |
| field well (sunken) on card (the manuscript) | #0C0D10 | #1D1F25 | 1.18 | 1.4.11 (3:1) | **FAIL** |
| field well (sunken) on overlay (menus, windows, tooltips) | #0C0D10 | #262933 | 1.34 | 1.4.11 (3:1) | **FAIL** |
| field well (sunken) on page | #0C0D10 | #101114 | 1.03 | 1.4.11 (3:1) | **FAIL** |
| page-coloured field on card | #101114 | #1D1F25 | 1.15 | 1.4.11 (3:1) | **FAIL** |
| primary button edge (accent) on card | #A23B24 | #1D1F25 | 2.50 | 1.4.11 (3:1) | **FAIL** |
| primary button edge (accent) on overlay | #A23B24 | #262933 | 2.20 | 1.4.11 (3:1) | **FAIL** |
| current tree row bar (accent) on a selected row | #A23B24 | #0C0D10 | 2.95 | 1.4.11 (3:1) | **FAIL** |
| location bar (line-strong, 2px) against the dock | #F7F4EE | #F3EFE6 | 1.05 | 1.4.11 (3:1) | **FAIL** |
| pressed format button (sunken) against the toolbar | #0C0D10 | #1D1F25 | 1.18 | 1.4.11 (3:1) | **FAIL** |
| pressed format button ring (line-strong) on its sunken fill | #555658 | #0C0D10 | 2.64 | 1.4.11 (3:1) | **FAIL** |
| pressed toggle edge (accent) on the bar | #A23B24 | #101114 | 2.87 | 1.4.11 (3:1) | **FAIL** |
| pressed library filter (sunken) against the card filter | #0C0D10 | #1D1F25 | 1.18 | 1.4.11 (3:1) | **FAIL** |
| checked swatch ring (line-strong) on the swatch menu | #616266 | #1D1F25 | 2.70 | 1.4.11 (3:1) | **FAIL** |
| current menu/palette row (sunken) on overlay | #0C0D10 | #262933 | 1.34 | 1.4.11 (3:1) | **FAIL** |
| checkbox checked fill (accent) on card | #A23B24 | #1D1F25 | 2.50 | 1.4.11 (3:1) | **FAIL** |
| focus mode: dimmed paragraphs at 32% | #5F6166 | #1D1F25 | 2.66 | 1.4.3 (4.5:1) | **FAIL** |
| thread filter: other sections at 20% | #46484E | #1D1F25 | 1.80 | 1.4.3 (4.5:1) | **FAIL** |
| teleprompter focus: other lines at 32% (dark stage) | #565656 | #0B0B0C | 2.68 | 1.4.3 (4.5:1) | **FAIL** |
| receded preview frame label at 50% | #5F6168 | #15161B | 2.92 | 1.4.3 (4.5:1) | **FAIL** |
