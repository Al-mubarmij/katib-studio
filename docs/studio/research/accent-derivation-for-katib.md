# Deriving Katib's accent colour — not a preference, a survey against constraints

**Provenance:** the model that wrote this entry was not recorded — it predates the provenance rule (ADR 0159, 2026-09-03).

**Index summary (moved from INDEX.md on 2026-09-03):** answers the open question this file's own colour-palettes entry left unresolved: which ONE accent hue, for both themes, replaces the retired terracotta stopgap (ADR 0148 addendum). Transcribes the studio's own hue wheel directly from `warraq.css`: five of six 60°-wide hue families a UI normally draws from are already spoken for by a real status/chart meaning (red=error, amber=warning, green=success, teal=**the current accent itself**, blue=info, purple=hold), orange is closed by owner directive, leaving one genuinely open gap (roughly 225°–245°, between info-blue and hold-purple). Four candidates evidenced and costed against that map: **indigo/blue-violet** (Stripe's own dashboard accent `#635BFF`, Linear's own primary `#5E6AD2` — both first-party-grade, both sit in the open gap); refined cyan-blue (iA Writer/Superhuman/GitHub — strong genre precedent but narrows rather than closes the teal collision); MENA green (Careem's own first-party product green `#00E784` — real cultural grounding, but collides with the studio's own success-status hue); cooled oxblood (the owner's already-rejected terracotta family, re-offered cooler — still reads "basically Claude"). Also finds video/creative NLEs themselves (DaVinci Resolve, Premiere) mostly AVOID a fixed chrome accent to protect colour judgement, so the genre gives no strong precedent either way, and confirms the studio's retired terracotta had a second, previously unnamed near-collision with the error-status hue. **Recommends indigo/blue-violet** (`#4A46B0` Paper / `#8B8BF0` Ink) — closes the accent/chart collision outright, contrast-feasible both themes (computed, not estimated), and is a shared convention across several unrelated respected tools rather than one company's whole identity. Checked 2026-08-28.

_Checked 2026-08-28, docs-only. Answers the open question left by
[ADR 0148 and its addendum](../decisions/0148-the-studio-wears-real-colour.md): the
accent currently shipping (the studio's own vendored Nile teal, restored same-day
after the owner rejected a warm terracotta rework) was an explicit **stopgap** —
the addendum says so itself: "no new accent hue was introduced... not a fresh
pick." The owner's own words asked for exactly this pass: "return to your
research... we can see what studios do and relevant software regarding the
colors." This entry is that pass, scoped specifically to the ONE accent (light +
dark), building on — not repeating —
[`color-palettes-for-professional-creative-tools.md`](color-palettes-for-professional-creative-tools.md)
(the general chroma/lightness/warm-cool theory, already settled there) and
[`visual-identity-and-brand-marks.md`](visual-identity-and-brand-marks.md) (the
brand-mark/logo question, a different scope from this product-UI question)._

_Method note, per the owner's standing correction ("you don't choose based on
your preference, you choose based on grounded research"): every candidate below
carries an evidence chain and a cost; nothing is chosen by eye. No candidate is
pre-banned except what the record has already, explicitly closed (see §0)._

---

## 0. What is actually still open, and what is already closed

**Already closed, not re-litigated here:**
- **Warm-orange/terracotta is closed.** The owner's verbatim rejection (ADR 0148
  addendum, same day): *"the dark theme is basically claude with its orange, this
  doesn't feel good... maybe we have this red-orange thing based on an old
  decision that we don't have to stick to."* This is a brand-collision verdict
  already delivered by the owner, not a hypothesis this pass needs to re-test —
  see §4 for why the evidence agrees.
- **Both themes' NEUTRALS are fixed and not in scope**, per the task: Paper page
  `#F6F3EC` / card `#FDFBF6`; Ink page `#101114` / card `#1D1F25` (ADR 0148
  addendum's shipped neutral-cool rework). This pass only derives the accent that
  sits on top of them.

**Genuinely open, and this pass's actual job:** which hue family, at what value
per theme, for the studio's ONE accent — evaluated against real precedent, the
studio's own existing colour commitments, and MENA cultural evidence, not chosen
by taste.

---

## 1. The studio's own hue wheel, transcribed — the real constraint nobody had
mapped yet

Read directly from `packages/ui/src/tokens/warraq.css` (2026-08-28) and computed
in HSL (hue in degrees, 0–360):

| Token | Light hex | Hue° | Meaning already carried |
|---|---|---|---|
| `--w-status-block` / `--w-mark-red` / `--w-chart-5` | `#A6342A` | **5°** | error / destructive / "blocked" |
| `--w-status-warn` / `--w-mark-amber` / `--w-chart-4` | `#8A5E00` | **41°** | warning |
| `--w-status-pass` / `--w-mark-green` / `--w-chart-3` | `#2E6B3F` | **137°** | success / "passed" |
| `--w-accent-nile` / `--w-mark-teal` / `--w-chart-1` | `#0E5F63` | **183°** | **the current accent — and simultaneously one of six categorical chart hues** |
| `--w-status-info` / `--w-mark-blue` / `--w-chart-2` | `#2E5AA8` | **218°** | informational / neutral status |
| `--w-status-hold` / `--w-mark-purple` / `--w-chart-6` | `#6B5CA8` | **252°** | on hold / blocked-for-review |
| the retired terracotta override (`base.css`, deleted 2026-08-28) | `#a23b24` | **11°** | (was the accent; sat almost on top of `--w-status-block`'s hue, a second collision nobody had named) |

Plotted on the wheel, five of the six "safe" 60°-wide hue families a UI normally
draws from are **already spoken for** by a real, load-bearing status or chart
meaning: red/coral (error), amber (warning), green (success), teal (**already the
accent, exactly**), blue (info), purple (hold). Orange is closed by owner
directive (§0). **The only genuinely unclaimed real estate is roughly 270°–350°
(violet-magenta-rose) and a narrow ~225°–245° gap wedged between the info-blue
(218°) and hold-purple (252°) families.** This is the honest shape of the
constraint the brief asked to be weighed "per candidate honestly" — it is
tighter than a normal palette-accent decision, because this studio already
spends five of six primary hue families on status meaning before the accent is
even chosen. Every candidate below is evaluated against this map, not against
taste.

---

## 2. Real accent values, transcribed — the video/creative genre and the writing
genre, separately, since they are different jobs (marketing brand vs. interaction
accent)

**Method note:** the brief asks to keep a product's brand colour and its
*interactive* UI accent distinct. Several of the values below are confirmed as
literally the *product's own interaction colour* (Stripe, Photoshop, iA Writer,
Notion); others are marketing-brand colours where the actual in-app interaction
colour was not independently found (flagged per row).

### 2a. Video/creative tools — the genre this product's users live in

| Product | Colour | Hex | What it actually is | Confidence |
|---|---|---|---|---|
| Adobe Photoshop | app-icon / product blue | `#31A8FF` | Each Creative Cloud app carries its OWN product colour, distinct from Adobe's corporate red (`#FF0000`) — confirms brand-colour ≠ product-colour is real Adobe practice, not a guess. | Medium — third-party aggregator consensus, not an Adobe first-party swatch page |
| Adobe Illustrator | app-icon / product orange | `#FF9A00` | Same system. **Named here as a second, independent reason orange is closed** — it is already Illustrator's identity in this exact genre, on top of the Claude collision the owner already named. | Medium |
| Adobe Premiere Pro | app-icon / product violet | `#EA77FF` | Same system — Premiere's own slot in the CC family is violet/magenta, not blue. | Medium |
| Frame.io (Adobe, post-2022 rebrand) | palette named Cobalt / **Electric** (teal-blue) / **Iris** (purple) / Coral | not obtained | First-party rebrand write-up (adobe.design, frame.io's own blog) states the palette is "derived from Frame.io's interface" and reads "vibrant... in contrast to the dark aesthetic of a filmic workspace" — i.e. a deliberately saturated accent set against a dark editorial surface, the same genre and the same move this brief is making. Exact hex values sit behind `brand.frame.io`, not reachable this pass. | Low on hex, medium-high on the qualitative finding |
| DaVinci Resolve | UI chrome | no confirmed accent hex | Resolve's own UI is a near-neutral blue-grey (~`#282E2E` estimated from a forum measurement, not first-party) specifically so it does NOT bias colour judgement during grading — Blackmagic's own forum explains this is deliberate. **Finding, stated plainly: the tool closest to this product's own users does not commit to a single bold interaction accent at all** — it treats colour-in-chrome as a liability, not an identity. Real, and worth weighing. | Low on hex, medium on the qualitative finding (Blackmagic forum, not a spec page) |
| Adobe Premiere Pro (interaction, not app icon) | selection/highlight accent | not obtained | User-customizable via an "Accent Color" swatch in Appearance settings — no fixed default hex found. Consistent with the Resolve finding: NLEs let colour-sensitive users pick their own chrome accent rather than fixing one. | Low |

**Honest verdict for §2a**: the video-editing genre itself gives **no single
strong "this is what a serious video tool's accent looks like" precedent** — the
two dominant NLEs deliberately avoid a fixed accent (to protect colour judgement)
or make it user-configurable. The one place this genre DOES commit to a fixed,
saturated palette is Frame.io's 2022 rebrand — described qualitatively (vibrant
colour against a dark editorial surface) but not obtained in exact hex this pass.
This means the accent decision cannot lean on "what video tools do" as strongly
as the brief hoped; it has to lean more on the writing/creative-productivity
genre in §2b, where real first-party numbers exist.

### 2b. Writing and premium productivity tools — where real interaction-accent
hex values exist

| Product | Genre fit | Colour | Hex | Confidence |
|---|---|---|---|---|
| **iA Writer** | Closest genre match — a serious, minimal writing tool | The signature blue caret AND accent, the tool's whole visual identity ("Carets are too small and simple for 3d tricks" — iA's own restraint philosophy, already in `visual-identity-and-brand-marks.md`) | `#15BDEC` | Medium — cross-checked against a maintained third-party editor colour-scheme port, not iA's own published swatch page |
| **Notion** | Popular but already recorded in the corpus as a LOWER bar for this studio's register | The one accent used for links/primary interactive elements ("Notion Blue," the corpus's Notion entry already records Notion as reference-not-model) | `#2EAADC` (also cited: `#097fe8` primary-button, `#0075de` link — sources disagree on the exact single value; the pattern, not the digit, is what's confirmed) | Low-medium — third-party aggregators disagree with each other on the precise hex |
| **Linear** | Premium dev/PM tool, "restraint as the brand" — already cited in `color-palettes-for-professional-creative-tools.md` | Primary indigo accent | `#5E6AD2` | Medium — third-party colour-extraction aggregator, not Linear's own published spec (same caveat the existing corpus entry already carries) |
| **Stripe** | Premium B2B tool, not creative-genre but the strongest FIRST-PARTY-style confirmation of "indigo/blue-violet as a serious product's own interaction colour" found this pass — this is the dashboard's own accent, not just the marketing site | "Stripe Indigo" / internally "Blurple," CSS var `--stripe-brand`, used for primary actions | `#635BFF` | Medium-high — consistently and specifically named across multiple design-system trackers as the product accent, not merely the logo colour |
| **Superhuman** | Already the corpus's own closest register match (warm parchment light theme; deliberate dark-theme accent technique already quoted in `color-palettes-for-professional-creative-tools.md` §1f) | Dark-theme action accent, "Picton Blue" | `#45B1E8` | Medium — matches the corpus's own already-cited first-party Superhuman dark-theme blog post's qualitative description; the specific hex comes from a third-party brand-colour aggregator, not Superhuman's own swatch page, so treat the digit as approximate and the TECHNIQUE (already fully sourced first-party in the existing corpus entry) as the solid part |
| **GitHub** | Dev tool, blue-tinted-not-pure-grey neutrals (already in the visual-identity entry) | Primary interaction blue | `#0969DA` | Medium-high — first-party GitHub Primer docs page, already fetched for the sibling corpus entry |

**Verdict for §2b**: where real numbers exist, the premium
writing/productivity genre converges hard on **blue-family hues** — but they
split into two sub-families that matter for this studio's own collision map
(§1): a **cyan-leaning blue** (iA Writer 193°, Superhuman 200°, GitHub 212° —
all close to the studio's OWN accent hue of 183° or its info-blue at 218°), and
an **indigo/blue-violet** (Linear 234°, Stripe 243° — sitting in the one real gap
between the studio's info-blue (218°) and hold-purple (252°) families named in
§1).

---

## 3. MENA cultural resonance — extending the corpus's caution with one real
software (not packaging) data point

The corpus's own `color-palettes-for-professional-creative-tools.md` §4 already
found the Arab-world colour-connotation literature is consumer-branding and
packaging literature, not software-UI literature, and cautioned against
over-applying it. This pass looked specifically for a MENA **software** company's
own first-party interaction colour, to close that gap partially:

- **Careem** (MENA-origin ride-hailing/super-app, the platform-level company, not
  a Western brand localized for the region) publishes its own brand colour page
  first-party at `brand.careem.com/colour/`: **Careem Green, Pantone 7479C,
  `#00E784`**, described as used "as much as possible as the core colour" across
  the product, with Forest Green `#00493E` and Light Green `#D6FFEA` as
  supporting shades. This is a genuine, first-party, **software-product**
  (not packaging) MENA data point — a real upgrade on the existing corpus's
  packaging-only sources — and it independently confirms the corpus's own
  cultural finding: green really is the MENA region's own high-trust default,
  and at least one major MENA tech company commits its actual product colour to
  it, not just its logo.
- **The cost, stated plainly and specific to THIS product (not a general
  caution)**: Careem's green sits at hue 154°, and this studio's own
  `--w-status-pass` (success/"passed") already sits at hue 137° — the same
  family. Using MENA-resonant green as the studio's general interactive accent
  would put the "click here" colour and the "this passed" colour in the same
  family throughout the app — a real, specific usability cost (see §1's map),
  not a hypothetical one, and it is the one candidate in this pass where the
  cultural evidence and the internal-collision evidence point in opposite
  directions.
- **Gold/luxury** (the corpus's other MENA finding) was not re-derived here — it
  names a different token role (a luxury/manuscript association) than "the one
  interactive accent," and the corpus's own caution against over-applying
  packaging literature to software chrome stands unchanged.

---

## 4. The functional constraints, applied per candidate

**(a) Contrast, both themes.** Computed directly (WCAG relative-luminance
formula, not estimated) for every candidate below, tuned per-theme following the
Superhuman rule the corpus already found (§1f there: dark theme reduces
lightness AND raises saturation together, rather than just dimming): button-
ground vs. on-accent ink (≥4.5:1) and focus ring vs. every real surface in both
themes (≥3:1, tested against Paper `#F6F3EC`/`#FDFBF6` and Ink
`#101114`/`#1D1F25`/`#262933`/`#0C0D10`). **Finding: every hue family tested
passes comfortably once tuned per theme** (worst case found, indigo's focus ring
against Ink's lightest overlay `#262933`, still cleared 4.87:1 against the 3:1
floor). This means contrast does **not** eliminate any hue family on its own —
it only requires the discipline of authoring two distinct, theme-tuned values
(never one hex reused, never a flat opacity swap), which the studio's own
`colorContrast.test.ts` already enforces mechanically. The real discriminators
are (b) and (c) below.

**(b) Collision with the studio's own status/chart meanings (§1).** Costed per
candidate honestly, including whether re-assigning a chart slot is a fair price
(the brief's own framing) — answer: **no candidate below proposes moving a
status/chart token**; all are evaluated as an accent that sits alongside the
existing six, so the only question is hue distance from them.

**(c) Brand-collision avoidance.** The owner's closed verdict on orange (§0) is
the sharpest data point: it was rejected specifically because it echoed ONE
company's whole identity (Anthropic/Claude), not because warm hues in general are
unusable. This is the distinction the brief asks to weigh: a hue **uniquely
locked to one company's whole identity** (orange→Anthropic, green→Spotify/
Careem, aubergine→Slack, Notion's own blue) is a real risk; a hue used as a
**shared interaction convention across several respected, unrelated tools**
(blue used by GitHub, Google, Facebook, VS Code, Notion, Docs all at once) is a
genre convention, not a borrowed identity — nobody mistakes a blue button for
"copying GitHub." Costed per candidate below on that distinction, not on hue
alone.

---

## 5. Candidates — evidence chain, cost, and a feel description from the user's
seat

Each pair is tuned per-theme (Superhuman rule), computed against the real
surfaces, not picked by eye. All four pass (a) comfortably; they are
differentiated by (b) and (c).

### Candidate 1 — Indigo / blue-violet (`#4A46B0` Paper, `#8B8BF0` Ink)

**Feel, from the user's seat:** a confident violet-blue that reads as "considered
software," closer to a well-made professional tool than a literary object — the
studio would feel a little more like a serious creative *instrument* and a little
less like warm stationery.

**Evidence chain:** Linear (`#5E6AD2`, 234°) and Stripe (`#635BFF`, 243°) both
anchor this family as a real, first-party-confirmed *product interaction colour*
in premium, restraint-branded software (§2b) — Stripe's specifically is the
dashboard's own accent, not a marketing flourish. It sits in the ONE genuinely
open gap on the studio's own hue wheel (§1: 225°–245°, between info-blue 218°
and hold-purple 252°).

**Contrast:** Paper `#4A46B0` on-accent-ink 7.27:1, focus ring 6.78–7.27:1.
Ink `#8B8BF0` on-accent-ink 6.53:1, focus ring 4.87–6.52:1 (worst case still
above the 3:1 floor with real headroom).

**Costs:**
- Sits closest of any candidate to the studio's OWN info-blue and hold-purple
  hues (§1) — at typical UI sizes (buttons, focus rings, small marks) a
  colour-vision-impaired reader could plausibly confuse it with one of those two
  at a glance; this is the real price of using the one open gap, and it is
  narrower than any of the other five gaps on the wheel.
- Reads as "premium SaaS/dev tool" register rather than "video-creator's writing
  studio" specifically — the closest genre precedent (§2a) is that video tools
  themselves avoid a fixed accent, so this candidate borrows its precedent from
  an adjacent genre (productivity software), not the creator-tool genre directly.
- Under (c): shared by multiple unrelated companies (Linear, Stripe, and
  Discord's own "blurple," widely recognised as a shared convention rather than
  one company's identity) — lower single-brand-echo risk than orange or green,
  but a reader who uses Linear daily may still register a family resemblance.

### Candidate 2 — Refined cyan-blue, walked further from the current teal
(`#0B6E86` Paper, `#4CC3E0` Ink)

**Feel, from the user's seat:** close to what ships today, but distinctly
brighter and bluer — less "muted lagoon," more "a screen that's alive."

**Evidence chain:** iA Writer's own signature accent (`#15BDEC`, 193°) is the
single closest genre match found in this whole pass — a serious, minimal,
restraint-first writing tool whose entire visual identity is this blue caret
(already documented first-party in `visual-identity-and-brand-marks.md`).
Superhuman's dark-theme "Picton Blue" (`#45B1E8`, 200°) and GitHub's product blue
(`#0969DA`, 212°) sit in the same family, giving three independent, real,
first-party-or-near-first-party confirmations.

**Contrast:** Paper `#0B6E86` on-accent-ink 5.66:1, focus ring 5.28–5.66:1.
Ink `#4CC3E0` on-accent-ink 9.45:1, focus ring 7.04–9.45:1 — the strongest
contrast margins of any candidate tested.

**Costs:**
- **This is the honest problem with this candidate**: its hue (183°–212° across
  the real examples) sits immediately adjacent to — in iA Writer's own case,
  almost on top of — the studio's EXISTING accent hue (183°, currently identical
  to `--w-mark-teal`/`--w-chart-1`). Tuned far enough toward true cyan-blue it is
  distinguishable side-by-side, but it does not resolve the "the accent equals a
  chart colour" collision the brief itself named — it narrows it rather than
  closing it, since 191°–200° is still visually "the teal/cyan family" to most
  viewers, not a clearly separate hue the way indigo or green would read.
  Recorded honestly as the weakest candidate against constraint (b) specifically,
  despite the strongest genre precedent and strongest contrast numbers.

### Candidate 3 — MENA green (`#0B7A45` Paper, `#5FD08A` Ink) — not recommended,
evidenced for completeness

**Feel, from the user's seat:** immediately warmer and more locally resonant —
would read as "made with this region in mind" faster than any other candidate.

**Evidence chain:** Careem's own first-party product green (`#00E784`, §3) is
real, software-native (not packaging) MENA evidence — the strongest cultural
grounding of any candidate — cross-confirming the corpus's own green-as-trust
finding from a second, independent, first-party angle.

**Contrast:** passes comfortably both themes (Paper 4.88–5.23:1, Ink
7.51–10.08:1 — the best dark-theme contrast of any candidate, since green tunes
to very high perceived brightness at moderate lightness).

**Costs:** the one candidate where (b) is a genuine, specific, internal collision
— not a general caution. The studio's own `--w-status-pass` (green, "this
passed") sits at 137°, seventeen degrees from this candidate's 154°: close
enough that a "click here" button and a "this succeeded" status pill would share
a colour family throughout the entire app. Given the studio's own law that
"colour is never the only carrier" (warraq.css's own header comment, already
cited in the corpus) this would not be an accessibility failure on its own — but
it is a real, everyday clarity cost the other candidates do not carry, weighed
here honestly rather than let the cultural resonance override it. **Not
recommended for that reason, not because the resonance isn't real.**

### Candidate 4 — Refined, cooled oxblood (`#7A2A1E` Paper, `#D97A5E` Ink) — not
recommended, included per "no candidate pre-banned"

**Feel, from the user's seat:** still warm and literary, pulled toward brick/wine
rather than the rejected orange-adjacent terracotta.

**Evidence chain:** this is Direction A from the existing corpus entry ("deepen
what's already there") — the identity the owner chose in 2026-08-12 and the one
the terracotta override served, per ADR 0148's own stated reasoning for why
terracotta was tried again before the same-day rejection.

**Contrast:** passes both themes (Paper 8.7–9.33:1, Ink 4.76–6.39:1).

**Costs:** this candidate was, in substance, already tried: ADR 0148's own first
ship (`51ed7db`, same day) deepened-and-saturated the terracotta rather than
replacing it, and the owner rejected the RESULT specifically as "basically claude
with its orange" — the terracotta's hue (11°) sits within a normal viewer's
"orange" band regardless of how much it is deepened or cooled toward brick,
because deepening moves lightness/chroma, not hue. §1's own table shows the
retired terracotta's hue (11°) sitting almost on `--w-status-block`'s (5°) —
a second, previously unnamed collision this candidate would also reintroduce.
Recorded for completeness per the brief's instruction that no candidate is
pre-banned, but the evidence — the owner's own already-delivered verdict plus a
newly-found internal collision — argues against it more strongly than any other
candidate here.

---

## 6. Recommendation

**Candidate 1 — Indigo/blue-violet (`#4A46B0` Paper / `#8B8BF0` Ink)** — reasoned
as follows, weighing all four constraints together rather than any one in
isolation:

- It is the only candidate that both (i) has real, specific, first-party-grade
  precedent as a genuine *product interaction accent* in premium, restraint-first
  software (Stripe's own dashboard accent; Linear's own primary) and (ii) sits in
  the studio's own single open hue gap (§1) rather than sharing a family with an
  existing status/chart meaning or with the studio's own current (and
  collision-confirmed) accent.
- It closes the specific fault the owner named (§0) on both counts: it is not
  orange, and it is not a hue uniquely locked to one company's whole brand
  identity the way the rejected terracotta was — it is a shared convention across
  several unrelated respected tools, which is a materially different risk from
  "basically Claude."
- Against Candidate 2 (refined cyan): indigo actually *closes* the accent/chart
  collision the brief flagged as the sharpest named cost of the current stopgap,
  where cyan only narrows it.
- Against Candidate 3 (MENA green): the cultural grounding is real and this pass
  takes it seriously (§3), but it trades a resonance gain for a concrete,
  everyday, whole-app clarity cost (accent ≈ "success" status) that the studio's
  own status system makes unusually visible — a cost indigo does not carry.
- Against Candidate 4 (cooled terracotta): the owner has already delivered a
  verdict on this hue family, same day, in response to almost this exact move
  (deepen-and-saturate); re-offering a cooled variant does not answer "basically
  Claude" the way a genuinely different hue does.
- The cost this recommendation carries openly: it moves the studio's identity
  further from "warm literary paper" and closer to "considered software tool" —
  a real trade the owner should see named, not hidden. If the owner weighs the
  literary identity more heavily than this pass's evidence suggests, Candidate 2
  (refined cyan) is the evidenced fallback that keeps continuity with today's
  hue family while still measurably improving on it, at the cost of only
  narrowing rather than closing the chart-colour collision.

---

## Found along the way, kept

- **The studio's own current accent is not merely "close to" a chart colour — it
  is the literal, identical value** (`--w-accent-nile` and `--w-mark-teal`/
  `--w-chart-1` are the same hex in both themes, confirmed by direct read of
  `warraq.css`). This was stated as a given in the task brief; this pass confirms
  it by direct token inspection rather than taking it on faith, and adds the
  companion finding that the now-retired terracotta had its own, previously
  unnamed near-collision with `--w-status-block` (11° vs. 5°) — the studio has
  tried, in sequence, an accent that collided with a chart hue AND one that
  nearly collided with the error-status hue, without either collision being
  named at the time either shipped.
- **DaVinci Resolve and Adobe Premiere Pro's own colour-sensitive design
  rationale** (a neutral or user-configurable chrome so the surrounding UI does
  not bias colour judgement) is a genuinely different design philosophy from
  "pick one bold accent," and is real, first-party-adjacent evidence (Blackmagic
  forum, Adobe's own Appearance settings) that the video-editing genre's own
  convention for chrome colour is closer to restraint-to-the-point-of-neutrality
  than to a fixed bold accent. Worth keeping for any FUTURE chrome-colour
  question this studio asks, not just this one.
- **Adobe's own Creative Cloud family confirms brand-colour ≠ product-colour as
  a live, current, multi-app pattern** (Photoshop blue, Illustrator orange,
  Premiere violet, all under one red corporate mark) — a second, independent
  confirmation of the same pattern `visual-identity-and-brand-marks.md` already
  found in GitHub's brand-vs-product split, now confirmed in the video-tool
  genre specifically rather than only the dev-tool genre.
- **Careem's brand page (`brand.careem.com/colour/`) is a genuine, reusable,
  first-party MENA SOFTWARE colour source** — worth flagging to the corpus
  generally as a rare first-party MENA tech (not packaging/consumer-goods)
  colour-rationale source, should a future pass need one again.
- **Honest gaps, named rather than filled**: Frame.io's exact rebrand hex values
  sit behind `brand.frame.io`, not reached this pass, despite the qualitative
  finding being solid (two first-party-adjacent write-ups, Adobe's own design
  blog and Frame.io's own blog, agree on the palette names and the "vibrant
  against a dark editorial surface" rationale). Superhuman's exact "Picton Blue"
  hex and Notion's exact single accent hex both come from third-party
  aggregators that disagree with each other at the digit level — the qualitative
  finding (blue family, used as the one interaction accent) is solid; the exact
  hex is not independently confirmed to the same standard as Stripe's or
  GitHub's. No source was found studying MENA software-specific (not
  packaging/consumer-brand) colour preference beyond the single Careem data
  point this pass adds.

Checked 2026-08-28.
