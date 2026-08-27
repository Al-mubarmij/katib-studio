# Icon systems

_Checked 2026-08-20 (refutation-seeking pass, F5). Reuse this before searching the web; add to it — with a new date — when something here is re-verified or extended._

## Are the Bold/Italic/Underline icons always the letterforms B/I/U, and does that localize?
**Verdict: MIXED.** The letterforms are the convention; localization of them is a vendor split.
Microsoft localizes the letterforms to match the local-language command name: German uses F/K/U (fett/kursiv/unterstrichen) ([windows-faq.de](https://www.windows-faq.de/2021/03/02/text-im-word-mit-tastenkombination-formatieren-fett-kursiv-unterstreichen/)), French uses G/I/S (gras/italique/souligné) ([editions-eni.fr](https://www.editions-eni.fr/livre/word-versions-2024-et-microsoft-365-9782409048548/caracteres)), and Spanish uses N/K/S; the localized glyph variants ship inside Segoe MDL2/Fluent icon sets, and a related GitHub issue also shows Korean WordPad using non-B/I/U glyphs ([microsoft-ui-xaml issue #5710](https://github.com/microsoft/microsoft-ui-xaml/issues/5710)). Google does not localize these glyphs: Material Symbols ships a single `format_bold`/`format_italic`/`format_underlined` icon set used worldwide, regardless of UI language ([Google Fonts, Material Symbols](https://fonts.google.com/icons)). No major English-locale tool was found using non-letterform icons for these three controls. Arabic-UI glyph behaviour could not be confirmed from an authoritative source: Arabic help pages name the commands (غامق / مائل / تسطير) but do not show or describe the glyph used on the button. This needs checking against a real Arabic build before assuming either way.
**For this studio:** the letterform convention (B/I/U or a localized equivalent) is safe to keep, but the studio should not assume localization is either required or forbidden — Microsoft does it, Google doesn't, and Arabic specifically is unverified. Check a real Arabic-locale build before deciding whether to localize these three glyphs. Recorded for F5's ADR.

## Is there a standard convention for how an icon system declares its size?
**Verdict: CONFIRMED.** A size prop with a pixel default is the dominant convention, and the unsized-SVG fallback size is a real, specified value.
Lucide React exposes a `size` prop plus CSS overrides, defaulting to 24 ([Lucide sizing guide](https://lucide.dev/guide/react/basics/sizing)); Lucide also documents `1em` as a supported sizing option via CSS ([Lucide global styling guide](https://lucide.dev/guide/react/advanced/global-styling)). Feather bakes width/height into the SVG itself (overridable), defaulting to 24 ([Feather README](https://github.com/feathericons/feather/blob/main/README.md)). Primer Octicons expose a `size` prop in pixels, defaulting to 16 ([Primer Octicons](https://primer.style/octicons/code/)). Material Symbols is a font, sized via `font-size` plus an optical-size (`opsz`) axis, defaulting to 24 ([Google Fonts, Material Symbols docs](https://developers.google.com/fonts/docs/material_symbols)). Fluent System Icons instead ship per-size components (e.g. `Mail24Filled`), covering sizes 16/20/24/28/48 ([fluentui-system-icons README](https://github.com/microsoft/fluentui-system-icons/blob/main/packages/svg-icons/README.md)). Separately, the widely-cited "unsized SVG falls back to 300×150" behaviour is real and specified — it comes from CSS 2.1 §10.3.2/§10.6.2's rule for a replaced element with no intrinsic size, not from the newer `css-images-3` spec ([CSS 2.1 spec](https://www.w3.org/TR/CSS21/visudet.html), [MDN, scaling of SVG backgrounds](https://developer.mozilla.org/en-US/docs/Web/CSS/Scaling_of_SVG_backgrounds)).
**For this studio:** the size-prop-with-pixel-default convention (most commonly 24, Octicons' 16 being the exception) is a safe pattern to follow for the studio's icon system. Guard against the CSS 2.1 300×150 fallback by always emitting concrete width/height, or a viewBox paired with an explicit CSS size — and if citing the fallback behaviour in a record, cite CSS 2.1, not css-images-3. Recorded for F5's ADR.

## What is the canonical "download" glyph, and where does the studio's own icon convention put a new one? (2026-08-27, G10)

**Verdict: CONFIRMED, transcribed directly from source rather than assumed.** Lucide's
`download` icon (tagged "import · export · save"), fetched from the library's own raw
SVG source (`raw.githubusercontent.com/lucide-icons/lucide/main/icons/download.svg`,
2026-08-27): a vertical drop-line (`M12 15V3`), a downward chevron partway down
(`m7 10 5 5 5-5`), and a rounded-corner tray beneath it
(`M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4`) — the "arrow into a tray" form near-
universally recognized for a download action, confirmed rather than assumed from a
description. This is Lucide's canonical form specifically; other sets (Feather,
Material Symbols, Octicons) were not re-checked this pass since the studio's own
existing icons (`PencilIcon`, `TrashIcon`, `MoreIcon`, etc., `apps/studio/src/shared/
icons.tsx`) already draw from Lucide-family stroke conventions and this file's own
first entry above already establishes that convention as the one in use.

**Where the accessible name lives — reused from this file's own standing rule, not
re-derived.** Every icon in `apps/studio/src/shared/icons.tsx` is `aria-hidden="true"`
by the file's own house rule (its own head comment: "the NAME belongs to the control
that wears it... never to the glyph"), guarded by `app/patterns.test.ts`'s
`elements: ['svg']` row (no `<svg` may be written outside this one file). A new
`DownloadIcon` transcribing the path data above belongs in that file, in that style
(`viewBox="0 0 24 24"`, the shared `STROKE` spread, `DEFAULT_ICON_SIZE`), with its
accessible name carried entirely by the wrapping button's `aria-label` — the exact
pattern `ProjectRow.tsx`'s existing `PencilIcon`/`TrashIcon` buttons already use
(`aria-label={\`Rename ${project.title}\`}`, etc.). Full mapping onto the Library's own
per-project ⋯ menu is in `research/startup-and-project-models.md`'s 2026-08-27 (G10)
section, §(d).

Checked 2026-08-27.

**Extended 2026-08-27 (G12, build-wave grounding): glyphs for the five toolbar-overflow
actions, checked against Lucide's own published set (lucide.dev, fetched 2026-08-27) —
the same icon vocabulary this file already draws `MoreIcon`/`DownloadIcon` from, kept as
ONE house vocabulary rather than mixing in a second icon set.**

| Studio action (command id) | Real-world object it draws | Lucide glyph, transcribed | Confidence |
|---|---|---|---|
| Add on-screen text (`edit.addOnScreenText`) | a lower-third/chyron | `captions` (a captioned-frame glyph; tagged "subhead," the broadcast-caption sense) — **not** `closed-caption` (a rounded "CC" badge, the ACCESSIBILITY-standard glyph, a different real object with an established different meaning) | Medium — no glyph anywhere is drawn specifically as "lower third"; `captions` is the closest real glyph whose own tag set names on-screen text over video, not the CC-badge sense |
| Add quote card (`edit.addQuoteCard`) | a pull-quote/quote graphic | `quote` (Lucide ships a literal quotation-mark glyph, the same mark this file's own B/I/U pass already established real toolbars draw literally) | High — a direct visual match, the most literal glyph of the five |
| Add to shot list (`edit.addShotRow`) | a camera shot / a clapperboard slate | `clapperboard` (tagged movie, film, video, camera, cinema, action — the standard film-production glyph) | High — the clapperboard is the one glyph in this set with an unambiguous, single real-world referent |
| Keep as-is / do-not-translate (`edit.addDoNotTranslate`) | a locked/protected term | `lock` (Lucide's standard padlock; already this file's own house convention for "protected, do not change" everywhere else a studio needs it — no separate research needed, it is the generic glyph every icon set uses for this meaning) | High — universal, not genre-specific |
| Add pronunciation guide (`edit.addPronunciation`) | how a word sounds | `volume-2` (a speaker-with-soundwaves glyph, tagged sound; the standard "hear it" glyph across every audio UI checked in this file's earlier passes) | Medium-high — real and common, but note it also means "turn up volume" generically; the ACTION context (attached to a single selected word, inside the overflow's own labelled row) disambiguates it the way this file's own B/I/U pass already established context does the disambiguating work for reused letterform glyphs |

**Honest gap, named rather than invented:** no glyph anywhere in Lucide, Feather, or
Material Symbols is drawn SPECIFICALLY for "lower third" or "on-screen text label" as a
distinct concept from closed captioning — broadcast graphics software (Vizrt, NewBlue)
uses its own proprietary iconography, unpublished and not a general icon-vocabulary
source this corpus can transcribe from. `captions` is offered as the nearest honest
option, not a confirmed established convention, and should carry a text label the first
time a writer meets it (the toolbar's own `title`/tooltip, which every button here
already carries per `FormattingToolbar.tsx`'s shipped pattern) rather than standing on
the glyph alone.

**The responsive-collapse rule — when a toolbar moves items into overflow.** Two real,
dated, first-party mechanisms, neither of which this corpus had checked before:

- **Microsoft's Fluent UI `CommandBar` "dynamic overflow"** (`IsDynamicOverflowEnabled`,
  shipped Windows 10 version 1607 and on by default; Microsoft Learn, fetched
  2026-08-27): primary commands move into the overflow menu automatically as the bar's
  available width shrinks, and back out as it grows — the mechanism is live and
  continuous, not a fixed breakpoint.
- **PatternFly's Toolbar/Overflow-menu pattern** (already in this corpus's
  `toolbars-and-formatting-controls.md`, seventh pass): the same shape, named as a
  general design-system convention rather than one vendor's implementation.

**Honest gap:** neither Google's nor Microsoft's own help pages state Google Docs'
PARTICULAR collapse behaviour in citable terms — the search evidence available this pass
describes Docs' toolbar shrinking/compressing under a narrow window rather than moving
named items into a kebab, which is a DIFFERENT strategy (icons shrink/tighten spacing)
from Word's ribbon (whole command GROUPS collapse into a single dropdown button showing
the group's own icon) or Fluent's CommandBar (individual items move one at a time).
**For this studio:** `FormattingToolbar.tsx` already ships the ADR 0136 "More actions"
button as a FIXED, always-present overflow for the five low-frequency actions — the
open half this section answers is that the SAME button is the correct target for
narrow-width collapse too, following Fluent's dynamic-overflow shape (items move into
the SAME menu, priority order = declaration order, least-frequent first) rather than
inventing a second collapse mechanism — there is no case for two different overflow
destinations on one bar.

Checked 2026-08-27.
