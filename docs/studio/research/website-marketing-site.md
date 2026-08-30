# Website marketing site — page structure, IA, and shared chrome

_Two discovery passes for the public site (ADR 0151), 2026-08-30. Method: direct page fetch, transcribed not invented; failures stated. Verdicts are the honest read. The site itself is out of this corpus's usual UI-convention scope, but the findings are kept here per research-once-keep-it; the launch folder's `11-GROUNDING.md` holds the sibling URL/slug/font/hreflang/Cloudflare findings._

## Information architecture — how many pages, which ones (13 sites)

Nav/footer census, checked 2026-08-30: iA Writer, Bear, Obsidian, Ulysses, Scrivener (Literature & Latte), Craft, Things (Cultured Code), Zed, Linear, Ghost, Panic, Basecamp, + Basecamp's Shape Up mini-site.

**Verdict — a two-tier nav, not a flat set of equal tabs:**
- **Primary nav** converges on Product/Features (all 13), then Pricing (8/13), Download (several), Support/Help (~half), Blog/Community (common).
- **About is universal but footer-tier** — present on every site, in the footer "Company" column in ~10/13, essentially never a primary-nav item even for famous founders.
- **A "Standard"/manifesto/spec page** has real precedent for its content type (Keep a Changelog, 12factor.net, Basecamp's Shape Up, Obsidian's homepage manifesto) but is **never a co-equal primary tab** — it's footer-tier, homepage-folded, or its own mini-site reached from a footer link.
- **Language switcher**: always a small header/footer control, never a primary tab; labelled in each language's own name, never a flag (iA Writer, Obsidian, UN all confirm). UN's `/en` `/ar` path-prefix is the confirmed routing precedent.

**Two gaps, stated plainly:**
- **No comparable site ships a "Handoff"-shaped page** (here-is-the-real-deliverable, browsable). Genuinely novel for Katib. Nearest real analogues, adjacent domains: StudioBinder's live-populated sample call-sheet links, and GitHub's browsable-file-tree + provenance strip (commit/license beside the content). Build Handoff from those two mechanics, not a screenshot.
- **Pricing + Download are near-universal and absent from Katib's set** — a real deviation, but justified by Katib's own decisions (free early release D1 → no price; zero-install web app → "Open Studio" replaces "Download", the Linear "Open app" pattern). Recorded as a deliberate, decision-backed absence, not an oversight.

## Per-page section order (precedents that drove the build)

- **Home** — hero (one-line thesis + real screenshot: iA Writer, Linear) → staged journey strip (Linear's Intake→Build→Ship *rhythm*) → 1–3 plain principle lines (Obsidian's manifesto *shape*, not length) → press strip only if real → closing CTA. Keep it Obsidian-short, not iA-Writer-long (their length comes from years of press/testimonials Katib doesn't have).
- **Product** — hero → staged sequence organized by the writer's WORK not features → no trailing feature-catalog. **Standout precedent: Descript** (descript.com, a real script-to-video tool) whose product page is literally stage-ordered (Record→Edit→Refine→Share→Multiply), each stage a real screenshot — exactly the shape Katib's brief asks. Named counter-example to avoid: Basecamp's feature-tiled `/features`.
- **Handoff** — hero → browsable real instance (GitHub mechanic) → provenance strip → optional multiple sample links (StudioBinder). Least precedent cover; budget extra design care.
- **Standard** — version-first masthead + self-changelog (Keep a Changelog) → numbered rules (12factor.net) → explicit sourcing statement (12factor names its real sources) → footer-tier placement (Shape Up).
- **About — product-led** (18-site pass): the choice tracks one axis — *is the founder's lived experience load-bearing trust evidence?* Person-led where yes (Scrivener, Basecamp, Craft, Flying Meat, Brett Terpstra); product/mission-led where the founder is incidental or withheld (iA Writer, Panic, Zed, BBEdit — several never name the founder at all). Katib chose product-led (D10, following brand-first D12), so About draws on iA Writer/Panic/Zed/BBEdit: a short anti-mission framing, brief principles, a plain factual maker line at most.
- **Help** — search/category grid, no sales language (Bear, Obsidian, Things all keep Help purely functional). Categories: Get started · Storage & safety · Languages · If something goes wrong. Real gap in all three precedents: data-loss *recovery* (they document deletion, not recovery) — Katib should be deliberately better here.

## Shared chrome

- **Nav**: small primary set + a visually-distinct CTA (Linear/Zed set "Open app"/"Download" apart from plain nav). About/Standard/Legal/Language in the footer/secondary tier.
- **Footer** columns modeled on the census: Product · Company · Support · Legal (universal).
- **Language control**: native-name labels, header placement fits Katib (small site, both languages structurally equal). **Thin-evidence flag**: no strong *indie bilingual RTL/LTR visual-style* precedent exists (Anghami is the only real RTL/LTR site found, and it's a large VC consumer platform — poor match). Native-name labelling + `/en//ar/` routing are well-precedented; the RTL visual treatment of the switcher is a design judgment with weak precedent cover.

## Found along the way
- Financial/scale transparency (Ghost, Are.na) is a third credibility path — not a fit for Katib (no numbers to show).
- Startup-failure postmortems blame product-market fit, never founder-visibility/IA choices — association and IA are second-order to whether the product solves a real problem.
- Craft's homepage is founder-narrative-led while its nav is entirely conventional — IA conventionality and content-tone are independent axes.

## Second pass, 2026-08-30 — the measured layer, and one correction to the pass above

The first pass (above) established the site's IA and the About question from 13 + 18 real
sites, read as content and structure. It did not measure anything. A second pass, the same
day, read six sites live with `getComputedStyle` and DOM measurement — **Apple** (Final Cut
Pro, Logic Pro), **Adobe** (Photoshop, Premiere), **Linear**, **iA Writer**, **Obsidian**,
**Zed**, plus **Descript**, **Keep a Changelog**, **Apple Support** and **Adobe Help** — and
added the creative-studio precedent group the first pass had missed entirely. Its full
findings are kept, at length, in four committed files:

- [`website-spec-system-2026-08-30.md`](../reference/website-spec-system-2026-08-30.md) — nav,
  footer, language switcher, typography, spacing, motion. Measured values.
- [`website-spec-pages-2026-08-30.md`](../reference/website-spec-pages-2026-08-30.md) —
  per-page anatomy, measured.
- [`website-completeness-gaps-2026-08-30.md`](../reference/website-completeness-gaps-2026-08-30.md)
  — performance, accessibility, SEO, security, RTL depth, theming, assets, testing, print.
- [`website-implementation-grounding-2026-08-30.md`](../reference/website-implementation-grounding-2026-08-30.md)
  — the provenance audit of the first, discarded implementation.

The numbers worth carrying in the head, each measured 2026-08-30:

- **Hero display type clusters 38–44px** across three unrelated registers (Linear 38, Apple 40,
  Adobe 44) — tight, not sprawling, even for big brands. **Weight carries a site's personality
  more than size**: Apple's 600 and Adobe's 800 sit 4px apart and read as different worlds.
- **Body line-height is 1.5–1.6 everywhere** (Adobe 1.5, iA Writer 1.55, Linear ~1.5–1.6) —
  four external corroborations of the value the product's own `base.css` already cites
  Butterick for.
- **Containers**: iA Writer 1024, Linear 1376, Apple a nested 1024/980/734/646 set, Adobe a
  nested set topping out at **1440** — which is also the product's own `--w-max-content`.
- **Apple's section padding measures 96px**, repeated. That is the citation for a
  marketing-site rhythm above the product's own 64px ceiling.
- **Hover transitions run 100–320ms**, never instant: Linear 100ms, iA Writer 200ms, Apple
  320ms. The indie end matches this studio's register; Apple's pacing belongs to a motion
  product.
- **Alignment is a real fork, measured not assumed**: Apple's hero computes `text-align:
  center`, Linear's computes `start`. Editorial/left is this studio's side.
- **Every site measured uses ONE sans for display and body** — including iA Writer, whose whole
  product is about writing typography. Katib's serif-display pairing has **no precedent in this
  reference class**; it is an editorial convention and a deliberate identity choice, and the
  honest thing is to flag it rather than claim a precedent match.
- **Neither Apple nor Adobe gates its primary CTA by viewport or platform**, even for products
  that cannot run on a phone at all. Platform incompatibility is never solved on the marketing
  page; it is left for the moment of use.
- **Three real mobile-nav strategies exist among the indie set**, not one: no collapse needed
  (iA Writer, 2 links + CTA), CTA persists while links collapse (Linear), everything collapses
  and the hero carries the CTA (Zed, Obsidian).
- **Adobe's real Arabic labelling**, transcribed from its live region list: "مصر - اللغة
  العربية" beside "Egypt - English". Native script, the language naming itself in itself, **no
  flags anywhere** in 90+ entries.

**The correction.** The first pass described Descript's product page as validating a
vertically-stacked, alternating left/right zigzag, and a build was made on that reading.
Measuring the real page found it is **not a vertical zigzag at all**: it is a horizontally
scrolling carousel of five fixed-size cards, and inside every card the text is left and the
screenshot right — never mirrored. Checking the other two staged precedents found the same
absence: Apple uses a fixed feature-tile grid per topic, and Adobe stacks each stage
identically (all five stage videos measured at the same left:249, width:464). **None of the
three supports alternation.** The PRINCIPLE the first pass took from them — organise by the
writer's real stages of work, never by feature name — is genuinely triply-precedented and
stands. The MECHANISM was an invented detail layered on a real principle, which is a failure
mode worth naming: a correct citation for the idea does not make the shape it was built into
cited.

**Honest limits of the second pass.** GitHub's repository page renders through a client-side
shell that resisted the measurement technique that worked on every other site, so the Handoff
page's borrowed mechanic is grounded in structure but not in pixel proportions, and no number
is claimed for it. The Final Cut Pro hero rendered as a black rectangle in every capture —
consistent with an undecoded background video or a scroll-gated reveal, and stated as partial
rather than full confirmation. The browser automation twice drifted to an unrelated site
mid-sequence; every finding was re-verified on a fresh tab afterwards.

## Third pass, 2026-08-30 (evening) — two conventions measured that the audits found uncited

The form audit found two shipped chrome behaviours resting on no measurement at all: the
appearance (light/dark) control, whose head comment claimed "every comparable marketing site
measured carries one" when no site had ever been measured for one, and the current-page nav
underline, which no pass had checked against any site. Both were measured this evening in a
live Chromium pane against the same six-site comparable set the system spec uses. DOM reads
via `getComputedStyle` and attribute checks, on a subpage that appears in each site's own nav
so a current-page state genuinely existed.

**Appearance/theme control — 0 of 6 sites ships one.** linear.app/pricing, zed.dev/pricing,
obsidian.md/pricing, ia.net/writer, apple.com/final-cut-pro, adobe.com/products/premiere.html:
a DOM sweep of every button/switch/radio/select/labelled control for theme/dark/light/
appearance/color-scheme vocabulary returned zero appearance controls on all six (Zed's one hit
is "Theme Builder", a product-feature link; Obsidian's is "Themes", the same). The comparable
set answers the completeness pass's open question ("does the SITE need a manual toggle, or does
it simply follow system preference?") by measurement: none of the six offers a manual control;
their pages follow `prefers-color-scheme` or ship one fixed appearance. The uncited "most
comparable sites ship a manual toggle" line in the completeness pass is refuted, not confirmed.

**Current-page nav marker — 3 of 6 mark it; none uses an underline.**
- **Linear** (pricing): the current link is brightened to full ink — `rgb(247,248,248)` against
  siblings' muted `rgb(138,143,152)`. No `aria-current`, no underline, same weight.
- **Obsidian** (pricing): same mechanism — current `rgb(255,255,255)` against siblings'
  `rgb(188,188,188)`. No underline. (Its language list separately carries a real
  `aria-current="true"` on the active language.)
- **Adobe** (Premiere): real `aria-current="page"` on the product-local nav, with the current
  "Overview" tab at weight 600 against siblings' 400. No underline; the 1px border-bottom is
  shared by all tabs, not a marker.
- **Zed** (pricing) and **iA Writer** (/writer): no current-page distinction at all — the
  current link is byte-identical in color, weight and decoration to its siblings.
- **Apple** (FCP): a different mechanism entirely — the local bar names the product (weight
  600) as identity; no `aria-current` anywhere in either nav.

**What transfers to Katib:** the precedented current-page forms are a brightened text colour
(Linear, Obsidian — secondary ink up to primary ink is the exact analogue) and the
`aria-current="page"` attribute (Adobe, and Obsidian's language list). A text underline is not
a form any measured site uses. And no appearance control ships anywhere in the comparable set.

**One more check from the same evening, for the accessibility statement's footer link:**
the completeness pass grounds the PAGE on GitHub and Linear publishing one voluntarily, but
neither GitHub's nor Linear's homepage footer links its statement at all — measured live
(github.com and linear.app footers, full link-text sweeps, zero accessibility hits). So a
footer link to an accessibility statement has no transcribable placement in the measured
set; where such a page hangs off the site is a recorded decision, not a precedent match.
