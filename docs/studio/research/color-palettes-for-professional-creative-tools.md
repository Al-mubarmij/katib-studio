# Colour palettes for professional creative tools — the landscape, what makes a palette read

**Provenance:** the model that wrote this entry was not recorded — it predates the provenance rule (ADR 0159, 2026-09-03).

**Index summary (moved from INDEX.md on 2026-09-03):** a DISCOVERY pass on the owner's "the whole studio reads pale or dull" verdict, every earlier design lock revoked. Transcribes the current baseline (Paper cream `#F6F3EC`/`#FDFBF6`/`#EFEAE0`, Ink `#15161A`/`#1C1E24`, terracotta accent `#a23b24`/`#E08A72` overriding the vendored teal) and cross-references two axes already answered in-repo (56watt's measured 7-pt lightness span; N5's ten-system contrast-rhythm citations in `base.css`) rather than re-deriving them. The new axis: **chroma is the lever, not lightness** (saturation is lightness-relative, chroma is absolute — a palette can look pale at "high" HSL saturation); **restraint and dullness are different failures** (quiet neutrals + one real-chroma accent reads premium; quiet everywhere reads dull); tinted-not-pure neutrals confirmed three independent ways (Radix, Material 3 HCT, Adobe Spectrum's CAM02-UCS rebuild — the deepest technical rationale found, "vibrant colours no longer have the same connotations they once did"). Palette-building authorities ranked and transcribed: Radix Colors' 12-step role system, Adobe Spectrum/Leonardo, Material 3 HCT, Refactoring UI's 5–10-shades-per-colour rule, GitHub Primer (partial). **Apple's HIG colour guidance CONFIRMED not a palette-building source** — semantic/appearance-adaptation guidance, a different question. Real product palettes transcribed at honest confidence (Superhuman's first-party dark-theme post is the standout — never pure black/white, "reduce lightness + increase saturation together" for dark accents); DaVinci Resolve/Premiere's own interface hex values are a genuine unfilled gap despite a dedicated search. Real MENA colour-connotation sources exist (green=trust, gold+black=luxury) but are consumer-branding literature, flagged not to over-apply to software chrome. Five candidate directions costed, no winner picked. Checked 2026-08-28.
rich vs pale, and candidate directions

_DISCOVERY pass, checked 2026-08-28, docs-only (no app code touched, no browser opened). For
the owner's verdict that Katib Studio "reads pale or dull" and the standing instruction that
every earlier design lock (including the current warm-paper/terracotta scheme) is revoked —
this is a genuine reopening, not a defence of what ships today. Method and quality were
constrained per the discovery rule; no candidate direction was pre-loaded — the five at the
end are a synthesis of what this pass found, not a checklist confirmed. Cross-references
[`visual-identity-and-brand-marks.md`](visual-identity-and-brand-marks.md) (the BRAND-MARK/
logo question — a different, narrower scope than the whole-product UI palette this entry
covers) and the in-repo [`../reference/design-audit-56watt-2026-08-17.md`](../reference/design-audit-56watt-2026-08-17.md)
(§A, §D — already measured the studio's own lightness compression and confirmed clean token
discipline; not re-derived here, only built on)._

---

## 0. The baseline — what Katib Studio actually wears today, transcribed exactly

Read directly from `packages/ui/src/tokens/warraq.css` and `packages/ui/src/base.css`
(2026-08-28), not from memory or from any prior document's paraphrase.

**Light theme ("Paper"):**

| Token | Hex | Role |
|---|---|---|
| `--w-surface-page` | `#F6F3EC` | page background — warm cream |
| `--w-surface-card` / `--w-surface-overlay` | `#FDFBF6` | card/overlay — near-white, warm |
| `--w-surface-sunken` | `#EFEAE0` | recessed wells |
| `--w-surface-panel` | `#F3EFE6` | docked-panel frame (N5, ADR 0045-era) |
| `--w-surface-ground` | `#e7e1d5` | what the docks rise above (N5) |
| `--w-ink-primary` | `#1C1B1A` | body text |
| `--w-ink-secondary` | `#5C574E` | secondary text |
| `--w-ink-faint` | `#6B665D` (Paper-tuned, ADR 0123 addendum) | tertiary/caption text |
| `--w-accent-nile` (role alias `--w-accent`) | **`#a23b24` — terracotta** | the ONE accent, overriding the vendored teal (`base.css:26`, "owner decision, 2026-08-12") |
| `--w-focus-ring` | same terracotta | re-pointed to match the accent (`base.css:35`) |

**Dark theme ("Ink"):**

| Token | Hex | Role |
|---|---|---|
| `--w-surface-page` | `#15161A` | page background — near-black, cool-neutral |
| `--w-surface-card` | `#1C1E24` | card |
| `--w-surface-sunken` | `#121317` | recessed |
| `--w-surface-overlay` | `#232630` | popovers/menus (lightest of the four) |
| `--w-surface-panel` | `#232630` | docked-panel frame — steps LIGHTER than canvas, on purpose (`base.css:301-308`) |
| `--w-surface-ground` | `#0d0e11` | what the docks rise above |
| `--w-ink-primary` | `#ECE8DE` | body text — warm off-white, not pure white |
| `--w-accent-nile` | **`#E08A72`** | terracotta, re-lightened for Ink's own contrast floor (ADR 0043) |

**The status/chart/mark families** (six hues each, both themes) exist as a separate,
already-researched palette (`highlight-colors-in-dark-mode.md`, `toolbars-and-formatting-
controls.md` fourth pass) — not re-derived here; this entry is about the CHROME palette
(surfaces, ink, the one accent), the thing the "pale or dull" complaint is actually about.

**What the studio has ALREADY measured about itself, not to be re-derived here:**

- `../reference/design-audit-56watt-2026-08-17.md` §A measured the light theme's own
  **surface-lightness span at ~7 percentage points of HSL-L across four core tokens**
  (sunken 90.7% → card 97.8%) — a directly relevant, ALREADY-QUANTIFIED reading of the
  "pale" complaint at the LIGHTNESS axis. This entry's own contribution is the axis that
  audit did not measure: chroma/saturation and hue temperature, not lightness spacing.
- `base.css`'s own N5 depth-token comments (lines 124–232, 284–315) already cite and compare
  against **ten published systems' panel-vs-content tone steps** (Fluent, Material 3,
  Adobe Spectrum, IBM Carbon, VS Code, IntelliJ, GitHub Primer, Zed, Atlassian) for the
  CONTRAST-RHYTHM-BETWEEN-LAYERS question the brief also asks about — median 3.2 L* (range
  1.7–5.2) in light themes; dark themes step the panel LIGHTER than canvas by +4–6 L*
  (Fluent +4.8, Spectrum +4.7, Material 3 +6, this studio's Ink +3.96). **This axis is
  already real, sourced, in-repo work — this entry does not repeat it, only cites it as
  already-answered.**
- `base.css:361-368`'s "Color discipline" section in the 56watt audit confirms **zero raw
  hex/rgba outside `var(--w-...)`** — the palette is mechanically 100% token-driven already;
  whatever changes, the DELIVERY mechanism is not the problem.

**What was NOT found already answered anywhere in the repo, and is this entry's real
contribution:** how SATURATED the accent is, how TINTED or PURE the neutrals are, and
whether the palette's overall CHROMA level (not lightness) reads as premium or flat. That is
what the rest of this entry researches.

---

## 1. What actually separates "rich/premium" from "pale/dull" — the measurable axes

### 1a. Saturation/chroma is the primary lever, and it is NOT the same thing as lightness

**Verdict: CONFIRMED, converging across every source checked.** Increasing a colour's
saturation makes it read more intense/vibrant; decreasing it makes it paler until it turns
grey — the textbook definition, restated consistently across UI-colour-theory sources
([Atmos Style — "Saturation" glossary](https://atmos.style/glossary/saturation); [Fruto
Design — "A guide to colour in UI design"](https://fruto.design/blog/a-guide-to-colour-in-ui-design)).

**The technical distinction that matters for building a palette, not just naming the
symptom**: saturation (HSL/HSV) is RELATIVE to a colour's own lightness, while **chroma**
(as used in LCH/OKLCH/CAM02) is an ABSOLUTE measure of colourfulness independent of
lightness — "a colour can have high saturation but appear dull if its lightness is very
low." This is the reason a palette can look pale even with "high" saturation numbers if it
was authored in HSL: a very light, high-saturation HSL colour can still read as washed-out,
because HSL's saturation number does not track how the eye actually perceives colourfulness
across different lightness levels. This is precisely why the modern palette-building tools
in §2 below (Radix, Spectrum, Material 3, Tailwind v4) have all moved to chroma-based colour
spaces (LCH/OKLCH/CAM02-UCS) rather than HSL.

### 1b. Restraint is not the same failure mode as dullness — the two must not be conflated

**Verdict: CONFIRMED**, and this is the single most load-bearing distinction for a studio
whose own working rules already commit to restraint (`owner-serious-premium-register`
memory; Geist's "restraint as a feature," already cited in `interaction-craft-and-polish.md`
B2). The convergent finding across UI-colour-theory sources: **"most practical UI colour
palettes use relatively low saturation for the bulk of the interface and reserve high
saturation for key interactive elements. Overusing high saturation produces UIs that feel
overwhelming and hard to scan."** The premium reading comes from **CONTRAST between a mostly
restrained field and a few genuinely saturated accents** — "a highly saturated colour
becomes vibrant WHEN USED IN TANDEM WITH less saturated colours... uniform pale colours
throughout create a dull appearance" ([search-synthesized across multiple UI-colour-theory
sources](https://fruto.design/blog/a-guide-to-colour-in-ui-design), cross-checked against
[Toptal — "A Spectrum of Possibilities: The Go-To UI Colour Guide"](https://www.toptal.com/designers/ui/ui-color-guide)
and [LearnUI.design — "Colour in UI Design: A Practical Framework"](https://www.learnui.design/blog/color-in-ui-design-a-practical-framework.html)).
**The failure mode "pale/dull" is therefore not "too restrained" — it is UNIFORM
restraint**, where the neutrals AND the one accent are both left at low chroma, so nothing in
the frame ever contrasts against anything else. A studio that keeps its neutrals quiet but
lets its ONE accent run at real chroma is doing exactly what this convention describes; a
studio whose accent is ALSO desaturated has no contrast left anywhere to read as considered.

### 1c. Tinted neutrals vs. pure/flat grey

**Verdict: CONFIRMED, with the strongest evidence from real shipped palette-building tools
(§2), not general UI-theory blogs.** Radix Colors' own 30+ scales are explicitly NOT pure
greys — every scale (including its dedicated grey scales) is engineered per-hue; Material 3's
own HCT neutral scale is stated directly: **"the neutral scale is the seed's hue at VERY LOW
chroma (default 0.02 in Oklch). This isn't pure grey — it's a slightly tinted grey that
matches the theme"** ([search-synthesized from Material 3/Material You HCT documentation,
cross-checked against `docs.materialkolor.com`](https://docs.materialkolor.com/material-color-utilities/com.materialkolor.palettes/-tonal-palette/index.html)).
Adobe's own Spectrum rebuild (§2b) went further: it moved its ENTIRE system off HSL into
CAM02-UCS specifically because HSL could not hold a consistent, pleasing relationship between
a scale's hue and its lightness/chroma at once. **A "pure" (0% saturation, hex-grey) neutral
is therefore itself a signal of an unconsidered palette by the evidence of every real system
checked here** — not because pure grey is wrong in isolation, but because none of the
professional systems surveyed actually ship one; they all tint even their neutrals, at a
LOW but non-zero chroma, toward the product's own hue family. **This studio's own neutrals
already do this, and correctly** — Paper's page/card/sunken tokens above are warm creams
(not grey), and Ink's are cool near-blacks, both already hue-tinted rather than pure — the
existing choice is directionally correct by this evidence; the open question is CHROMA
LEVEL and CONTRAST RHYTHM, covered next, not whether to tint at all.

### 1d. Contrast rhythm between layers — already answered in-repo (cross-reference only)

Covered fully by `base.css`'s own N5 comments and `design-audit-56watt-2026-08-17.md` §A/§B,
cited in §0 above. Not re-derived here.

### 1e. Warm vs. cool temperature — a real, citable choice with no universal winner

**Verdict: MIXED, both real, both premium-capable — genre and brand intent decide, not a
universal rule.** The real products surveyed split cleanly: **Superhuman** (a premium
productivity tool, the closest genre match to "serious professional creative tool" this pass
found with a first-party design writeup) explicitly commits to WARM — "a warm parchment
canvas (never pure white)... cream surfaces, charcoal text, hairline warm-gray borders"
([Refero Styles — Superhuman design-system breakdown](https://styles.refero.design/style/418b374a-be64-44f0-b17e-1d45308c7e62)).
**Linear** and **Vercel's Geist** (already cited in `interaction-craft-and-polish.md` B2 and
`visual-identity-and-brand-marks.md`) commit to COOL/neutral near-black. Both read as
premium in their own genre. **What is NOT mixed, and is the real finding**: every warm
example checked stayed OFF pure white/cream at the extremes (Superhuman: "never pure
white"; this studio's own Paper theme: `#F6F3EC`/`#FDFBF6`, both already off pure `#FFFFFF`)
and every cool/dark example stayed off pure black (Superhuman's own dark-theme writeup,
§2c below: "true black does not exist in our daily environment... can feel jarring";
this studio's own Ink theme: `#15161A`, not `#000000`). **The temperature choice is open;
the "never touch the true extremes" rule is not.**

### 1f. Accent colour: how sparingly, and at what chroma

Already covered by 1b above (restraint-as-contrast) and by this studio's own standing rule
(CLAUDE.md/ADR — accent ≤10% of any screen, `warraq.css:8`'s own header comment). The new
finding this pass adds: **Superhuman's own stated dark-theme accent technique is a specific,
two-part move, not just "use less of it"**: "we REDUCE LIGHTNESS so these colours do not
overpower nearby text. Second, we INCREASE SATURATION so they still have character" —
i.e. an accent used sparingly on a dark ground should get DARKER and MORE saturated at once
(not just dimmer), preserving hue while trading lightness for chroma
([blog.superhuman.com — "How to design delightful dark themes"](https://blog.superhuman.com/how-to-design-delightful-dark-themes/),
fetched 2026-08-28). This is a concrete, actionable, first-party technique this pass had not
seen stated anywhere else in the corpus.

---

## 2. Where the strongest published authorities for BUILDING a palette actually are

### 2a. Radix Colors — a real, widely-adopted 12-step scale system (fetched 2026-08-28)

**Verdict: CONFIRMED, a genuine palette-construction tool, not just a swatch list.** 30+
colour scales (22 chromatic + 6 grey + 2 metal), each with 12 steps, each step engineered for
a SPECIFIC UI role rather than an arbitrary tint/shade:

| Steps | Role |
|---|---|
| 1–2 | app/subtle backgrounds |
| 3–5 | component backgrounds (3 = rest, 4 = hover, 5 = pressed/selected) |
| 6–8 | borders/separators (6 = subtle, 7 = interactive, 8 = strong/focus-ring) |
| 9–10 | solid fills (9 = "the PUREST step... the step mixed with the least amount of white or black" — the actual brand colour; 10 = hover on a solid) |
| 11–12 | accessible text (11 = low-contrast, 12 = high-contrast) |

Contrast targets are pre-calculated against the modern **APCA** algorithm (not simple WCAG
ratio maths), specifically because APCA accounts for "blending differences in wide-gamut
colour spaces" and lets the system reach "the brightest yellows and reds possible" — a
concrete technical reason a chroma-aware contrast model produces a MORE vivid usable palette
than a naive-contrast one. Every scale ships a matching alpha variant for compositing over
arbitrary backgrounds. Source: [radix-ui.com/colors](https://www.radix-ui.com/colors),
[understanding-the-scale docs](https://www.radix-ui.com/colors/docs/palette-composition/understanding-the-scale).
**This is the single most directly REUSABLE authority found this pass** — its 12-role
structure maps almost exactly onto what this studio's own token names already separate
(`--w-surface-*`, `--w-line-*`, `--w-accent-*`, `--w-ink-*`), so adopting its STEP DISCIPLINE
(not necessarily its literal colours) is a low-risk way to check whether the studio's own
scale has enough distinct, role-correct steps.

### 2b. Adobe Spectrum's colour rebuild — the deepest technical rationale found (fetched
2026-08-28)

**Verdict: CONFIRMED, first-party, technically the richest source in this whole pass.**
Adobe rebuilt Spectrum's ENTIRE colour system off HSL onto **CAM02-UCS** (a perceptually
uniform colour-appearance model), explicitly because HSL could not maintain the relationship
they wanted between hue and lightness across an entire scale: "CAM02 is a scientific
advancement that corrects those irregularities and provides a more accurate model" of human
colour perception. They applied the **Bezold–Brücke effect** (real object colours shift
warmer at higher light intensity) deliberately, producing intentional "s-curve" hue
progressions as a colour lightens, rather than a flat single-hue ramp. Adobe's own stated
reason for pushing saturation UP in the rebuild, directly on-point for the "pale/dull"
question: **"vibrant colours no longer have the same connotations they once did"** — i.e.
Adobe treated their own prior, more restrained palette as read as dated/pale by comparison,
and the fix was a deliberate saturation increase, not a hue or lightness change. Source:
[adobe.design — "Reinventing Adobe Spectrum's colors"](https://adobe.design/stories/design-for-scale/reinventing-adobe-spectrum-s-colors).
**Leonardo** (Adobe's own open-source tool, used to build this system) is a real, live,
contrast-based palette generator any team can use directly:
[leonardocolor.io](https://leonardocolor.io) (referenced via [UX Collective — "Creating
contrast-based themes with Leonardo"](https://uxdesign.cc/creating-contrast-based-themes-with-leonardo-32b6219a090f)) —
worth naming as a literal, usable BUILD TOOL, not just a case study, if the studio ever wants
to regenerate its scales against a real contrast target rather than by eye.

### 2c. Material 3 / Material You's HCT system

**Verdict: CONFIRMED**, already partially cited in `interaction-craft-and-polish.md` B1/B5
for its DURATION tokens; this pass adds its COLOUR system. Material You's colour engine uses
**HCT (Hue, Chroma, Tone)** — a genuinely different axis set from HSL. Chroma runs
"0 (completely grey) to roughly 120 (most vibrant)" in HCT, and different ROLES in the
system are assigned deliberately DIFFERENT chroma ceilings from the SAME seed hue: the
primary scale keeps the seed's FULL chroma; the secondary scale holds the same hue at
REDUCED chroma (default ⅓) "for less-prominent accents and supporting UI"; and the neutral
scale holds the same hue at VERY LOW chroma (default 0.02) — "not pure grey... a slightly
tinted grey that matches the theme" (already quoted in 1c above). **This is a second,
independent confirmation of the same idea Adobe's Spectrum rebuild reached by a different
route**: one seed hue, several chroma LEVELS assigned by ROLE, never one flat saturation
value reused everywhere.

### 2d. Refactoring UI (Adam Wathan & Steve Schoger) — the practitioner canon for palette
COMPOSITION, not colour science

**Verdict: CONFIRMED, real, widely-cited practitioner guidance** (already a well-known book
in the frontend/design-engineer community — the same genre of source this corpus already
treats as citable practitioner-lore, e.g. Emil Kowalski, Rauno Freiberg elsewhere in the
corpus). Its concrete structural advice: a real palette needs **one or two primary colours
with 5–10 SHADES EACH** (not a single hex per role) plus **8–10 shades of grey** for
text/backgrounds/panels/forms — "you need more colours than a colour palette generator leads
you to believe... you can't build anything using only five hex codes." Design in GREYSCALE
first so contrast/hierarchy is solved before colour is added. Sources: [multiple
cross-checked summaries](https://medium.com/design-bootcamp/top-20-key-points-from-refactoring-ui-by-adam-wathan-steve-schoger-d81042ac9802),
the book's own site [refactoringui.com](https://refactoringui.com/). **Directly relevant to
this studio's own token count**: the studio's Paper theme currently has exactly THREE
distinct surface lightness steps plus one ground/panel pair (five total) and ONE accent with
one hover step (two total) — inside the LOW end of what this convention says a rich palette
needs, a second concrete, measurable confirmation of the "pale" diagnosis from a totally
different angle than the 56watt audit's lightness-span measurement.

### 2e. GitHub Primer — a real, dated, first-party neutral+accent system, partially
transcribed

**Verdict: CONFIRMED but incompletely fetched — an honest gap.** Primer's light-theme
neutral/border tokens confirmed by direct fetch: `--fgColor-neutral`/`--fgColor-muted`
`#59636e`, `--bgColor-muted` `#f6f8fa`, `--borderColor-default` `#d1d9e0` — a genuinely
BLUE-tinted grey family (not neutral-grey), consistent with 1c's finding that real systems
tint their neutrals. Primer's accent blue is `#0969da` (cited in the visual-identity entry's
own GitHub brand-vs-product finding, cross-referenced there). **What this pass could NOT
independently confirm**: Primer's own stated rationale for WHY the neutrals are blue-tinted
specifically, or its full 0–13 scale's hex values (the fetch returned only the summary CSS
variables actually rendered on the docs page, not the underlying primitive scale) — flagged
honestly rather than filled in from the third-party JSON package description.

### 2f. OKLCH — the modern colour space now underpinning several of the above, independently
confirmed as a 2026-current trend

**Verdict: CONFIRMED, current and load-bearing for anyone rebuilding a scale today.**
Tailwind CSS v4 shipped its ENTIRE default palette rebuilt in OKLCH specifically for
perceptual uniformity — "stepping lightness by the same amount looks like the same visual
jump regardless of hue," the same problem Adobe solved with CAM02-UCS and Material solved
with HCT, arrived at independently by a third major system. Browser support is effectively
universal by now (Chrome/Edge 111+, Safari 15.4+, Firefox 113+, ~93–95% global coverage) —
this is no longer a bleeding-edge risk. Sources: [multiple 2026-dated guides converging on
the same figures](https://66colorful.com/blog/oklch-color/), [Tailwind v4 OKLCH
writeup](https://medium.com/design-bootcamp/tailwind-v4-oklch-why-your-colors-got-better-without-changing-class-names-5e7e7565ee1e).
**Relevance to this studio, stated honestly**: the studio's own tokens are already
authored as plain hex + `color-mix(in oklab, …)` for its tint/wash formulas (`warraq.css`
throughout) — i.e. it ALREADY reaches for a perceptual colour space (`oklab`, a close
relative of OKLCH) for its DERIVED values, while its BASE hex values were chosen by hand/eye
rather than generated from an OKLCH scale. Whether to move the base authoring process itself
onto OKLCH is a build-time tooling decision, out of this discovery pass's scope — named here
as a real, current option, not decided.

### 2g. What Apple's HIG colour guidance actually is — answering the brief's own question
directly

**Verdict: CONFIRMED — it is NOT a palette-building tool, and this pass could not get past
Apple's own JS-rendered docs to quote it directly (a real access gap, stated honestly).**
Both direct-fetch attempts at `developer.apple.com/design/human-interface-guidelines/color`
and `.../foundations/color/` returned either a 404/redirect loop or a page shell with no
body text extractable by this pass's fetch tool — Apple's HIG pages are JS-rendered and
resist plain fetching, a known limitation this pass hit rather than a claim about the page's
absence. **What IS independently confirmed, from Apple's own Dark Mode HIG pages (which DID
return readable content) and cross-checked third-party summaries**: Apple's colour guidance
is scoped to **semantic/system colours and cross-appearance adaptation**, not palette
construction — "system colours automatically support both appearances; if you use a custom
colour, you need to supply both light and dark variants," a two-tier (base/elevated)
background model for perceived depth in Dark Mode, and a general purposefully-not-numeric
instruction to use system colours for consistency. **This directly answers the brief's
question**: Apple's HIG is a good source for HOW A COLOUR SHOULD BEHAVE across appearance/
accessibility settings (semantic roles, contrast testing under Increase Contrast/Reduce
Transparency) — it is NOT a source for WHAT HUES OR CHROMA LEVELS TO PICK. Radix, Spectrum,
Material 3 and Primer (2a–2e above) are the tools that answer that question; Apple's HIG
answers a different one. Recorded as a genuine, useful negative result, not a shortcut.

---

## 3. Real product palettes — transcribed values, honest confidence levels

| Product | Genre match | Palette read | Confidence |
|---|---|---|---|
| **Superhuman** | Premium productivity tool, closest genre + register match found | Warm parchment/cream surfaces (never pure white), charcoal text, hairline warm-grey borders; deep-maroon brand accent + vivid violet secondary accent, used sparingly for "brand punctuation"; dark theme built from "Cod Gray" (near-black, not pure black) + white, with a saturated blue ("Picton Blue") action accent. No shadows/gradients on UI surfaces — depth from LAYERING and photography, not elevation stacks. | Medium — third-party design-breakdown site (Refero Styles) plus Superhuman's own first-party dark-theme blog post (high confidence on the DARK-theme principles specifically, quoted in §1f) |
| **Linear / Vercel Geist** | Premium dev/PM tool, "restraint as the brand" | Near-monochrome dark UI: background `#010102`/`#0f1011`, light text `#f7f8f8`, one lavender-indigo accent family (`#5e6ad2` primary, `#7c5cfc`/`#8b5cf6` secondary accents), border `#24282c`. Already cited in `interaction-craft-and-polish.md` B2 and `visual-identity-and-brand-marks.md` for the SAME restraint posture. | Medium — third-party colour-extraction aggregator (mobbin.com/colors), not Linear's own published spec |
| **Adobe Spectrum** | The deepest TECHNICAL authority, not a single product's shipped screenshot | See §2b — CAM02-UCS built, deliberately increased saturation vs. its own prior generation | High — first-party Adobe design blog |
| **GitHub Primer** | Developer tool, blue-tinted (not pure) neutral family | `#59636e` fg-neutral, `#f6f8fa` bg-muted, `#d1d9e0` border-default (light theme); accent blue `#0969da` | Medium-high — first-party docs page, but the FULL numeric scale (0–13) was not independently re-fetched this pass |
| **Notion** | Popular, but explicitly a LOWER bar for this studio's own "serious/premium" register — recorded for contrast, not as a model | Dark mode: `#2F3438` main window, `#373C3F` sidebar, `#3F4448` hover; light mode `#FFFFFF` main, `#F7F6F3` sidebar | Low-medium — third-party aggregator sites, not Notion's own published spec |
| **DaVinci Resolve / Adobe Premiere Pro** | The CLOSEST genre match by INDUSTRY (video-creator tools) — the honest gap this pass could not close | Both are known, observably, to run very dark, low-chroma neutral UIs (DaVinci: user forum threads describe it as "black or dark brown," intentionally low-contrast "for colour grading work" so the surrounding UI does not bias colour judgement — Blackmagic's own forum, not a spec page; Premiere: ships three named presets, "Darkest / Dark / Light," per Adobe's own help page, but no hex values published) | **Low — genuinely unconfirmed.** No first-party pixel/hex spec was found for either tool despite a dedicated search pass. This is recorded HONESTLY as a gap rather than papered over with an invented "professional NLEs use #1E1E1E"-style claim; if this comparison matters for a future decision, the only reliable way to get real numbers is a direct colour-pick off a running copy of each app, not a web search. |

---

## 4. Arabic/MENA colour connotations — real, but a CULTURAL/marketing literature, not a UI-
chrome literature; use with real caution

**Verdict: MIXED — real, citable sources exist, but they describe brand/marketing/product-
packaging colour connotations, not UI-chrome conventions specifically; do not over-apply.**
Consistent findings across multiple sources ([Arab America — "Colors of the Arab World:
Meaning and Symbolism"](https://www.arabamerica.com/colors-of-the-arab-world-meaning-and-symbolism/);
[Labeeb — "Colour Psychology in Branding: How UAE Businesses Can Influence Emotions and
Trust"](https://www.labeeb.ae/color-psychology-in-branding-how-uae-businesses-can-influence-emotions-and-trust/);
[Sandy Times — "The Symbolic Use of Colour in Middle Eastern Fashion"](https://sandytimes.ae/articles/251/the-symbolic-use-of-colour-in-middle-eastern-fashion)):

- **Green**: the most trusted, highest-cultural-resonance colour — associated with Islam
  (traditionally linked to the Prophet), nature, life; a "high-trust default" in Arab
  consumer branding.
- **Gold (paired with black)**: the standard LUXURY signal across GCC premium/gifting
  categories; also carries a religious-manuscript association (Qur'anic illumination).
- **Royal blue + gold**: signals authority/heritage/institutional quality in established
  GCC brands.
- **White**: purity/peace; reads clean/clinical/modern in health-adjacent categories.
- **Red**: power/passion, used carefully — double-edged (also reads as danger in some
  contexts).
- The **Pan-Arab flag colours** (white/black/green/red) carry a specific, sourced
  14th-century poetic origin (already documented in full in
  `visual-identity-and-brand-marks.md` §2, not repeated here).

**The honest caution, stated plainly**: this is CONSUMER-BRANDING and product-packaging
literature (food, luxury goods, fashion), not literature about professional SOFTWARE-TOOL UI
chrome for a MENA audience specifically — no source found this pass studies how Arabic-
speaking creative professionals read a writing/editing tool's surface palette, as distinct
from a consumer brand's. **The one connection this pass finds genuinely load-bearing for
Katib Studio specifically**: green's near-universal high-trust reading, and gold's luxury/
manuscript association, are BOTH already loosely present in the studio's own existing colour
choices (green sits in the status/mark palette already; gold-adjacent warm tones sit in the
Paper theme's cream/terracotta family) — this is coincidental alignment worth NOTING, not a
claim that the studio's designers deliberately used this research, and not a reason to force
green or gold into the CHROME palette specifically if the measurable axes in §1 point
elsewhere. **Do not force this section's findings onto the decision** — they are context, not
a mandate, exactly as the brief itself cautioned.

---

## 5. Candidate directions — described from the user's seat, costed honestly

No winner is picked; the owner decides. Each is a real, evidenced DIRECTION, not an
invented one — every swatch below is either the studio's OWN existing token (marked
unchanged) or drawn from a cited real palette above, adapted to the studio's existing
7-region token structure (`--w-surface-page/-card/-sunken/-panel/-ground`, `--w-ink-*`,
`--w-accent-*`) so the cost estimate is about VALUES, not architecture.

### A. "Deepen what's already there" — richer Paper/Ink, same hue family, same accent hue

**What the screen would feel like**: unchanged in character — still the warm-paper/terracotta
identity — but the neutrals gain real hue presence instead of reading flat, and the
terracotta accent gets Superhuman's own dark-theme move (§1f): darker AND more saturated at
once, not just dimmer. Concretely: Paper's sunken/ground tokens shift a few points warmer and
darker to widen the range 56watt already measured as too narrow (7 pts → something closer to
Refactoring UI's implied 8–10-shade range); the terracotta itself gets pushed from its
current ~`#a23b24` toward a deeper, MORE saturated version rather than a lighter tint,
following Adobe Spectrum's own "vibrant colours no longer have the same connotations"
reasoning.
**Cost**: the smallest of the five — no re-authoring of the whole scale, `colorContrast.test.ts`
needs re-running against new values but the STRUCTURE (which token plays which role) does
not change; lowest risk of breaking anything already tuned (N5's depth work, ADR 0123's
contrast fixes).

### B. "Adopt a real 12-step scale discipline" — Radix-style role rigour, studio's own hues

**What the screen would feel like**: same visual FAMILY as today, but every surface/border/
text role gets its own step on a REAL 9–12-step ramp per hue (cream family for Paper, the
near-black family for Ink, terracotta as its own accent ramp) rather than the current 4–6
hand-picked tokens per theme. Concretely this means the accent gains real HOVER/PRESSED/
SOLID/TEXT steps (Radix's 3-5/9-10/11-12 split) instead of the current two-value pair
(`--w-accent-nile`/`-hover`), and borders split into subtle/interactive/strong the way
`--w-line-hairline`/`-control`/`-seam`/`-strong` almost already do but not on one documented
ramp.
**Cost**: medium — this is a REAL token-authoring project (new steps, new contrast checks per
step), but the STRUCTURE is directly evidenced (2a) and the existing token NAMES already map
onto most of Radix's roles, so it is extension, not invention. Higher review cost: more
tokens means more surfaces to re-verify against `colorContrast.test.ts`.

### C. "Near-monochrome ink, one loud accent" — the Linear/Geist direction

**What the screen would feel like**: a bigger swing. Ink theme goes closer to true
near-black (`#0f1011`-family rather than the current `#15161A`/`#1C1E24` pair, still not
pure black per 1e's "never touch the extremes" finding), text near-white, and the terracotta
accent becomes the SINGLE loud element in the whole frame — used at real saturation but at
even LOWER area coverage than today, the "restraint AND contrast together" reading from §1b.
Paper theme would need its OWN equivalent move (near-cream-white with the same single-loud-
accent discipline) to stay a matched pair.
**Cost**: high — this changes the FEEL of the product, not just its numbers; every screenshot
in every existing research entry, every ADR that cites a specific surface hex (there are
many, per the base.css read above), and the printed/exported artifacts (ADR 0143's PDF
export) would all need a fresh look-pass. The single biggest risk: this is the direction
FARTHEST from "warm paper, literary" — a real identity change, not a polish pass, and would
need an explicit owner sign-off before touching anything, not just a token edit.

### D. "Widen the depth ramp, leave hue alone" — the narrowest, most defensible change

**What the screen would feel like**: nothing about HUE changes at all — still cream/terracotta,
still near-black ink — but every existing surface step (page/card/sunken/panel/ground) moves
FARTHER apart on the lightness axis, closing the exact gap 56watt's own §A measured (7 pts
span) toward the wider ranges real systems use elsewhere in the SAME file's own N5 comments
(Material 3 surfaceContainer step of 4, IBM Carbon layer-01's 3.8, VS Code Light+'s 4.16 —
already cited in-repo). This is the option that answers "pale" purely on the AXIS the studio
has already researched and partially fixed (N5 did this for the DOCK/PANEL pair specifically;
this would extend the same logic to EVERY surface pair, including ones N5 deliberately left
untouched — "the manuscript, the project bar and the menu bar never take them").
**Cost**: low-medium — reuses N5's own already-proven method and its own citation set; the
open question is whether extending N5's dock-specific fix to every surface pair is itself a
scope change ADR 0045 deliberately declined ("exactly one thing rises off exactly one other
thing") — this direction would need to name that trade-off explicitly, not sidestep it.

### E. "A genuinely different accent hue, same everything else"

**What the screen would feel like**: keep every neutral exactly as it is (Paper cream, Ink
near-black, the depth ramp) and change ONLY the accent family — e.g. toward the MENA-
resonant green or gold family named in §4, or toward a cooler jewel tone (teal/indigo) that
reads more "video-studio-tool" than "literary journal." This is the cheapest possible test of
whether the "pale" complaint is actually about the ACCENT's chroma rather than the neutrals
at all — Superhuman's own dark-theme technique (§1f) applied to a NEW hue rather than a
retuned terracotta.
**Cost**: low to run as an experiment (one token family, one contrast re-check), but carries
a real identity risk of its own: the terracotta accent is not incidental — it is a named,
dated owner decision ("shifted to the finished-feel mockup's warm terracotta... to sit with
the literary-serif reading face," `base.css:15-17`) tied to the reading-face choice
(Newsreader/Fraunces serifs). Changing the accent hue without revisiting that stated reasoning
risks solving "pale" while breaking the coherence the terracotta was chosen to serve.

---

## Found along the way, kept

- **The studio's own `base.css` already contains a genuinely rigorous, cited, ten-system
  comparison for the CONTRAST-RHYTHM axis** (N5 comments, §0 above) — this was not
  previously indexed as research-corpus material because it lives in a source-code comment,
  not a `research/` file. Flagged for the orchestrator: consider whether N5's own citation
  list (Fluent, Material 3, Spectrum, Carbon, VS Code, IntelliJ, Primer, Zed, Atlassian)
  deserves promotion into this corpus directly, since it is exactly the kind of "verified
  once, reuse forever" material the corpus exists to hold, currently stranded in a CSS file.
- **A factual staleness found in a SIBLING entry, corrected here rather than silently left**:
  `visual-identity-and-brand-marks.md` §3 (2026-08-27) names "nile accent `#0E5F63`" as one
  of the studio's three obvious brand-palette colours — that is the VENDORED Warraq default,
  which `base.css` has overridden to terracotta (`#a23b24` Paper / `#E08A72` Ink) since
  2026-08-12, predating that entry's own check date. A short dated correction note was added
  directly to that file (see its own 2026-08-28 addendum) rather than silently left for a
  future session to trust the wrong hex.
- **Adobe's own admission that they deliberately raised Spectrum's saturation because "vibrant
  colours no longer have the same connotations they once did"** is a genuinely useful,
  quotable sentence for framing why "revoke the design lock and go richer" is not chasing a
  trend — a real, first-party design team stated the same instinct about their OWN
  already-shipped system.
- **APCA (the contrast algorithm Radix Colors is built on) is a strictly newer, more
  perceptually accurate model than the WCAG 2.x contrast ratio this studio's own
  `colorContrast.test.ts` currently checks against** — out of scope to change here, but
  worth naming: if a future palette rebuild wants MORE vivid colours while still passing a
  real contrast bar, APCA is the tool that makes that trade legible, where a plain WCAG ratio
  check tends to push toward safer/duller choices at the margins.
- **Honest gaps, named rather than filled**: Apple's HIG colour pages resisted direct fetch
  (§2g); DaVinci Resolve's and Premiere Pro's actual interface hex values were not found
  published anywhere (§3) despite a dedicated search; GitHub Primer's full 0–13 numeric grey
  scale was not independently re-confirmed beyond the docs-page summary variables (§2e); no
  source was found studying MENA-audience colour preference for SOFTWARE UI specifically, as
  opposed to consumer branding (§4).

Checked 2026-08-28.
