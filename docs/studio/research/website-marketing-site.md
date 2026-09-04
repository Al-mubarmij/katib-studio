# Website marketing site — page structure, IA, and shared chrome

**Provenance:** the model that wrote this entry was not recorded — it predates the provenance rule (ADR 0159, 2026-09-03).

**Index summary (moved from INDEX.md on 2026-09-03):** how 13 real comparable tools structure their marketing site: two-tier nav (About/manifesto footer-tier, not primary); Pricing/Download near-universal but deliberately absent for Katib (free early release D1, zero-install app); per-page section orders (Descript's stage-ordered product page the standout precedent); the 18-site About pass → product-led (D10/D12); shared chrome (native-name language switcher, UN /en//ar/ routing). Handoff is genuinely novel — built from GitHub's browsable+provenance and StudioBinder's live sample. **Second pass the same day adds the MEASURED layer** (six sites read live with getComputedStyle: hero type 38–44px, body leading 1.5–1.6, Adobe's 1440 container, Apple's 96px section rhythm, hover 100–320ms, Linear's left-aligned vs Apple's centred hero, every site using ONE sans so Katib's serif-display pairing has no precedent in this class, and neither Apple nor Adobe gating its CTA by platform) **and one correction: none of the three staged precedents alternates left/right — the zigzag was invented on top of a real principle.** Long-form in the four `reference/website-spec-*` / `website-completeness-gaps-*` / `website-implementation-grounding-*` files. Drove ADR 0151 and its addenda. Checked 2026-08-30. **Fourth pass, 2026-08-31: does home need a separate Product page, where does the brand mark go, and does each site's marketing look match its own app?** 12 of 12 single-product comparables (Panic excluded, multi-product) tell the WHOLE product story on the home page itself — zero require leaving home to learn what the product does; 4/12 (Things, Linear, Ghost, Basecamp) also keep a separate page, always as additive depth or audience/feature segmentation, never as home's replacement — direct evidence for the live "/product may be unnecessary" question, whichever way it's decided. Brand-mark placement: only 3/13 sites publish a public brand page at all (Obsidian, Zed, Linear, all fetched and quoted) — Linear's is the only one with a stated priority order (wordmark by default, logomark under space pressure, icon for social/chip contexts), and its own icon-only header matches that rule exactly once cross-checked; icon-only headers (Linear, Ghost, Basecamp) belong to the larger/established brands in the set, not the default. Favicon/OG-card artwork could not be confirmed for any site — a real tool limit, stated honestly, not a negative result. **Q4, added mid-pass on the owner's direct ask: does each site's marketing look match its own app's palette/type?** Confirmed with multiple independent sources for only 2/13 (Linear: Inter + near-black canvas + indigo-violet accent, documented as one system across site and app; Apple: SF Pro is a first-party, platform-wide typeface guaranteeing the match) — 3/13 have real partial app-side evidence with the site-side match unconfirmed (Bear's app accent is literally named "Red Graphite" `#D14C3E`, Obsidian's purple logo matches its app's default accent, Things' blue is shared informally), 1/13 has a flagged possible divergence (Zed's site shows Tailwind `blue-600` classes against its stated brand hex `#1348DC`), and 7/13 are honest unconfirmed gaps — this pass's tools cannot read computed CSS or sample screenshot pixels, stated as a limit rather than papered over.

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

## Fourth pass — 2026-08-31: does home carry the whole product story, and where does the mark go

Discovery pass, method: live `WebFetch` of each site's real homepage (and, where found, its
brand/press page), today. Reuses the 13-site set the first pass already named plus Descript
(already treated as the closest domain comparable for the Product page). Two open questions
drove this pass: (1) the owner's suspicion that Katib's separate `/product` page may be
unnecessary — does any comparable site actually need visitors to leave home to learn what the
product does? (2) where the brand SYMBOL appears versus the WORDMARK versus a full lockup,
which no prior pass had checked at all.

### Q1 — does a separate Product/Features page exist, and does home tell the whole story anyway

Per-site, checked 2026-08-31 (fetched live; "—" means not independently re-confirmed this pass):

| Site | Header nav "Features"/"Product" | Separate page? | Home page's own content |
|---|---|---|---|
| **iA Writer** (ia.net/writer) | No such nav item; sections (Focus Mode, Authorship, Syntax Highlight, Style Check…) are on-page | No | Full story: hero → Focus Mode → free trial → Authorship → Syntax Highlight → Style Check → Word-comparison → Markdown/export → cross-platform → press reviews → customer stories → newsletter |
| **Bear** (bear.app) | `Features` → `/#features`, same-page anchor | No | Full story: hero (platform tabs) → Markdown → Organize → Universal Beauty (design award) → Private Security → "And So Much More" → Image Tools → iCloud Sync → Sketch → pricing table → community → newsletter |
| **Obsidian** (obsidian.md) | No dedicated Features/Product link; Sync and Publish each have their OWN separate page (`/sync`, `/publish`) but general "features" (Links, Graph, Canvas, Plugins) live on home | Partial (two specific capabilities only) | Full general story on home: "Writing is telepathy" → privacy → customization → open-format → Links/Graph/Canvas overview → Sync → Publish → community CTA |
| **Ulysses** (ulysses.app) | No Features/Product nav item at all | No | Full story: hero → productivity → project management → proofreading → export/publishing → "Writing Books" feature list → "Posts & Articles" → productivity tools → sync → press → user stories |
| **Scrivener** (literatureandlatte.com/scrivener) | `Features` → `#features`, same-page anchor (the `/scrivener` page itself is L&L's single-product home) | No (the product's "home" *is* its features page) | Full story: hero → video → Rewrite/Reorder → Research → 9 feature deep-dives (Corkboard, Outliner, Styles, Split Screen…) → testimonials → platform variants → newsletter |
| **Craft** (craft.do) | `Product` nav item present, exact href/dropdown-vs-link not confirmable this pass (WebFetch could not resolve the markup) | Unconfirmed — honest gap | Home already carries: product overview (Docs/Tasks/Calendar/Whiteboards) → 10 user-persona stories → Write feature → Imagine/integrations → awards → Plan feature |
| **Things** (culturedcode.com/things) | `Features` → `/things/features/`, a real **separate page** | **Yes** | Home still carries a real story too: hero → "Simply Powerful" → platform product cards → testimonials → press ("Read All About It") → newsletter. The dedicated Features page is additive depth, not a replacement for home's own narrative |
| **Zed** (zed.dev) | `Product` nav item present; dropdown-vs-link not confirmable this pass (WebFetch twice failed to resolve the markup); no `/product` or `/features` URL found in what could be checked | Unconfirmed — honest gap, leaning "no" | Home already carries: hero → 3 pillars (Fast/Agentic/Collaborative) → activity feed → testimonials → "Zed Just Works" feature videos → remote dev → AI section → extensions → "Built with Care" → team letter → blog |
| **Linear** (linear.app) | `Product` is a **dropdown** whose items (Intake, Plan, AI, Build) are real separate pages (`/intake`, `/plan`, `/ai`, `/build`), confirmed via `[Learn more→](/intake)` etc. links found on the homepage itself | **Yes, but hybrid** | Home repeats the SAME four sections inline, in full (Intake and Integrations → Planning and Monitoring → AI and Automations → Build/Review/Ship), each with its own screenshot — the sub-pages are deep-dives reached by a "Learn more" link out of a section home already completes |
| **Ghost** (ghost.org) | `Product` groups four audience-segmented pages (For Creators/Publishers/Business/Developers) | **Yes, but segmented by audience, not by feature** | Home still carries the general product story: hero → site design → creator tools → audience growth → business tools → integrations → per-audience showcase (Publishers/Creators/Businesses) → "Built to Last" → closing CTA |
| **Panic** (panic.com) | No Features/Product nav — Panic is multi-product (Nova, Transmit, Prompt, games, Playdate); the home page itself is the only "product" overview and lists all product lines | N/A (not a single-product company) | Full story for every product line lives on home in one linear list; no separate consolidated product page exists at all |
| **Basecamp** (basecamp.com) | `Features` → `/features`, a real **separate page** | **Yes** | Home still carries substantial product content itself: hero + video → 6 core tools shown interactively → testimonials → stats → a 21-question "Features Q&A" (all "Yes") — `/features` is additive, not required reading |
| **Descript** (descript.com, added as the closest domain comparable, per the first pass) | `Features` is a **dropdown** to individual per-feature pages; no single consolidated "Product" page distinct from home | Partial (per-feature pages only, no one Product page) | Home carries the full staged story itself: hero → social proof → testimonials → 5-stage workflow (Record→Edit→Refine→Share→Multiply) → AI tools spotlight → use cases → enterprise → reviews → FAQ |

**Verdict, counted honestly:** of the 12 single-product-or-single-primary-brand sites checked
(Panic excluded as genuinely not comparable — no single product), **zero require a visitor to
leave the home page to learn what the product does and why** — every single one tells a
complete, standalone product story on the home page itself. **4 of 12** (Things, Linear, Ghost,
Basecamp) *also* maintain one or more additional pages beyond home — but in every one of those
four cases the extra page is confirmed **additive depth or audience/feature segmentation**, not
a replacement for a self-sufficient home page, and in Linear's case the extra pages are reached
by "Learn more" links out of sections the home page already completes in full. **2 of 12**
(Craft, Zed) have an unresolved "Product" nav item this pass could not pin down structurally —
named as an honest gap rather than guessed, though both sites' visible home content already
reads as self-sufficient regardless of what "Product" turns out to resolve to. No site in the
set uses a separate product page as the primary or sole place its product story lives.

**This is the direct, decision-relevant finding for Katib's own `/product` page:** the pattern
across every comparable checked is "home is self-sufficient; a second page, where it exists, is
optional extra depth." A separate `/product` page is not unprecedented (4 of 12 have some
version of one), but it is never load-bearing — nothing in this set backs a design where the
product story lives ONLY on a second page and home is thin.

### Q2 — brand mark placement: symbol vs wordmark vs lockup

Header logo, transcribed from each homepage fetch, 2026-08-31:

| Site | Header logo form |
|---|---|
| iA Writer | "iA" + "Writer" as paired text — a two-part text lockup, no separate icon confirmed in the nav itself |
| Bear | Icon (small logo image) + "Bear" text, side by side |
| Obsidian | Icon (gradient purple mark, `obsidian-logo-gradient.svg`) + "Obsidian" text |
| Ulysses | Text-only wordmark, "Ulysses" — no icon visible in the header |
| Scrivener | Unresolved — logo element present but not visually described in the fetched markup (honest gap) |
| Craft | Unresolved this pass (see Q1 gap) |
| Things | Text-only wordmark in the header itself ("Things"); icon imagery appears only in section dividers further down the page, not the nav |
| Zed | Text-only wordmark, "Zed" |
| Linear | **Icon-only** in the header nav, confirmed by a second, more targeted fetch — no "Linear" text next to the mark in the nav itself |
| Ghost | **Icon-only** — a simple bracket-shaped symbol, no wordmark in the header |
| Panic | Text-only wordmark, "Panic" |
| Basecamp | **Icon-only** — a symbol with no accompanying text in the header link |
| Descript | Icon (SVG) + wordmark, side by side |

**Tally:** of 13 sites, **3 ship icon-only in the header nav** (Linear, Ghost, Basecamp — all
established, widely-recognized brands), **4 ship icon+wordmark together** (Bear, Obsidian,
Descript, and iA Writer's own two-part text lockup), **4 ship text-only, no icon in the header**
(Ulysses, Things, Zed, Panic — several of these are exactly the "serious, restrained, indie
software" register Katib's own brand sits in), and **2 are unresolved gaps** (Scrivener, Craft).
Icon-only in the header nav is NOT the default; it is what the more established/larger brands
in this set do, plausibly because their icon alone is already recognizable — text-only or
paired icon+wordmark is more common among the smaller indie tools, which is Katib's own
position today.

**Brand/press pages found and read** (only 3 of 13 sites publish one at all — a real, useful
negative result on its own: most small software companies do not maintain a public brand page):

- **Obsidian** (obsidian.md/brand, fetched 2026-08-31): distinguishes an **icon** (app-icon
  asset, described as free to customize "for your personal use," commercial use needs
  permission) from a **logo lockup** — "For most applications, the lockup should be displayed
  as follows, using the purple mark and black or white text." Three lockup examples shown
  (purple mark + black text, purple mark + white text, single-colour black). No favicon,
  minimum-size, or clear-space rule stated. No incorrect-usage examples, only "Please do not
  edit, change, distort, recolor, or reconfigure the Obsidian logo."
- **Zed** (zed.dev/brand, fetched 2026-08-31): names a **logomark** (icon alone) and a
  **logo+wordmark**, explicitly declining to rank them — *"we don't enforce the use of one
  version over the other, meaning you can choose to use either."* Two app-icon variants exist
  (stable/preview builds) with no stated usage split. Colour is constrained to three values —
  *"brand blue (#1348DC), full white, and full black"* — *"don't render them in any other
  colors or with distorted sizes."* No favicon or social-avatar guidance; no clear-space or
  minimum-size rule; no correct/incorrect example images.
- **Linear** (linear.app/brand, fetched 2026-08-31): the most prescriptive of the three, and
  the only one that states a real priority order — *"The Linear wordmark should be used in all
  references to Linear as space allows."* The **logomark** is explicitly named as the fallback
  for constrained space: *"For tight layouts or logo-only grids, the Linear logomark is a
  concise way to refer to Linear."* A third, distinct **icon** form (described as "this
  stylized icon" with "an appropriate corner radius") is named specifically for **social
  media** and "chip" contexts — a three-way split (wordmark-first, logomark-for-tight-layouts,
  icon-for-social/chips) that none of the other two brand pages articulates this explicitly.
  Clear space: *"Provide plenty of space around Linear assets. Make them big or make them
  small, but give them room to breathe."* No minimum-size number given. Colour: a desaturated
  blue pairing (`#222326` dark / `#F4F5F8` light), monochrome usage stated as preferred.

**Cross-check against Linear's own stated rule and its own shipped header:** Linear's brand
page says the wordmark should be used "as space allows," yet Linear's own live header (Q1
table above, and the earlier fetch) ships **icon-only** — the header nav is exactly the "tight
layout" case its own guidelines name as the logomark's use case. The written rule and the
shipped chrome agree once read together; a snapshot of only the header would have looked like
a contradiction.

**Favicon and social-card (OG image) artwork — an honest, near-total gap.** None of the three
brand pages states a favicon rule, and `WebFetch`'s markdown conversion did not surface
`<link rel="icon">` or `<meta property="og:image">` tag values for ANY site attempted (iA
Writer, Linear, Descript all explicitly returned "not visible in provided content" when asked
directly). This is a tool limitation of this pass, not a confirmed absence — stated honestly
rather than guessed. What IS confirmed: no brand page names a favicon-specific rule even where
it covers everything else (app icon variants, social avatars, colour, clear space) in detail —
suggesting favicon treatment is left to fall out of the general icon asset rather than singled
out, but this is an inference, not a transcribed fact.

**What transfers to Katib:** three real, named precedents exist for exactly Katib's own open
question (symbol vs wordmark vs lockup, and where each goes) — Obsidian's context-based split
(icon = personal/app-icon use, lockup = "most applications"), Zed's explicit non-ranking (both
equally valid, use either), and Linear's three-way priority order (wordmark by default,
logomark under space pressure, icon for social/chip contexts) with its own header confirmed
following that exact rule. None of the three prescribes "symbol alone in the header" as a
default — where an icon-only header appears (Linear, Ghost, Basecamp), it belongs to sites
whose written guidance (where it exists) treats that as the tight-space exception, not the
first choice.

### Q3 — beyond the corpus's existing measured layer: extra pages, section rhythm, download CTAs

The existing corpus (second and third passes above, and `reference/website-spec-pages-2026-08-30.md`)
already measured hero shape, screenshot framing (device-framed vs bare, by page type), section
padding, and the appearance-toggle/current-page-nav questions in pixel detail. This pass adds
what those did not: whether About/Help/Contact exist at all across the WIDER 13-site set (the
measured passes checked only a few), and how the download/open-app call-to-action is actually
presented for local-first, pay-once, or free-and-open desktop tools — the category Katib's own
"Open Studio" (zero-install web app, D1 free release) sits beside.

**About/Help/Contact — a near-universal but not-quite-universal set, tallied across 13 sites:**
- **About exists as a real, findable page for 11 of 13** (iA Writer `/about-us`, Obsidian
  `/about`, Scrivener `/about-us`, Craft — not confirmed, Things `/about/`, Zed `/about`, Linear
  `/about`, Ghost `/about/`, Panic — folded into its footer company-address block rather than a
  dedicated page, Basecamp `/about`, Descript `/about`). **Ulysses is the one clean exception**:
  no dedicated About page exists — only `/people/`, a leaner "who's behind this" page rather
  than a mission/story page. **Bear is the other real exception, but a different shape**: Bear
  has no About page of its own at all — the footer's "About us" link goes to
  `shinyfrog.net`, the maker company's own site, not a Bear-branded page. Two different ways
  to be light on About: skip it (Ulysses), or delegate it to the maker's identity (Bear).
- **Help/Support exists for all 13**, no exceptions — confirming the earlier pass's "Help is
  functional, present everywhere" finding at the wider sample size. Three shapes recur: an
  in-site page (`/help`, `/support`, `/faq`), a subdomain (`help.ulysses.app`,
  `help.panic.com`), or documentation doubling as help (Linear's `/docs`, Zed's `/docs`).
- **A standalone Contact page is rare** — most sites fold contact into the Help/Support page
  (a "Contact us" link inside Support, not a top-level nav item) rather than giving it its own
  URL. Descript is the clearest exception, with a top-level `/contact` for sales specifically
  (a B2B pattern, enterprise deals) — not relevant to Katib's single-tier free product.

**Download/open-app CTA — three real, distinct presentations, tallied:**
1. **Direct app-store badges in the hero, no separate download page** (Bear, Ulysses): the CTA
   is literally "Get it on the Mac App Store" / iOS App Store buttons sitting in the first
   viewport, platform tabs switching which badge shows. No intermediate page at all.
2. **A dedicated `/download` page, reached by a header CTA** (Obsidian, Zed, Craft, Things):
   the header nav's own "Download" link goes to a page that detects the visitor's OS and offers
   the right build first, with other platforms below — Obsidian's copy is literally "Windows
   download" (platform-detected) plus a "More platforms" link.
3. **"Open app" as the PRIMARY, visually distinct CTA, with "Download" demoted to a plain
   footer/Resources link** — **Linear only**, and it is the single closest live precedent to
   Katib's own already-decided pattern. Linear's header carries "Open app" as a set-apart
   button (matching the corpus's earlier "Linear/Zed set 'Open app'/'Download' apart from plain
   nav" finding) while a plain "Download" link sits inside the footer's Resources column,
   confirmed this pass — the web app is the primary, first-class way in; a desktop download
   exists but is not the headline action. This is a precise structural match for Katib's own
   D1/D12 decision (`Open Studio` primary, no separate desktop install to headline).

**Section count and rhythm, home pages, tallied roughly by major-section count** (hero not
counted as a section): Bear and Ulysses run the longest (10–11 sections including a pricing
table and testimonials block on the home page itself); iA Writer and Scrivener also run long
(9–12, driven by press/testimonial accumulation the corpus's first pass already named as a
years-of-press effect Katib doesn't have yet); Obsidian, Zed, and Descript run mid-length
(7–9); **Linear is the shortest of the set that still tells a complete story** — 4 main
narrative sections (Intake/Plan/AI/Build) plus changelog, testimonials, and a closing stat —
consistent with the corpus's existing "keep it Obsidian-short, not iA-Writer-long" guidance,
now with Linear named as an even shorter real example of a complete home page.

### Found along the way

- **Scrivener's site structure is a genuine outlier worth naming**: Literature & Latte sells
  two products (Scrivener, Scapple) from one company site, and `/scrivener` functions as BOTH
  the product's home AND its features page at once (`#features` is an anchor on the same URL
  the top nav calls "Scrivener"). There is no separate marketing "home" above the product level
  except a thin company shell (Products/Community dropdowns, Store, Help). For a single-product
  site like Katib this doesn't transfer directly, but it's one more real data point that
  "product story lives on the page visitors land on first" holds even for a multi-product
  company, once you're inside one product's own section.
- **Panic is the strongest real counter-example to "always have a Features page"**: a
  successful, design-respected company with THREE product lines (dev tools, games, hardware)
  runs zero features/product subpages — everything is on one home page, organized by product
  line. Confirms a features page is a choice, never a requirement, even for a company with
  more to say than a single-product site would.
- **Ghost's "Product" nav item is a menu of AUDIENCES, not FEATURES** (For Creators / For
  Publishers / For Business / For Developers) — a genuinely different axis from every other
  site checked (which segment, when they segment at all, by feature or by workflow stage).
  Worth naming as a third real IA axis (audience-segmented) beside feature-segmented (Basecamp,
  Things) and workflow-stage-segmented (Descript, Linear's sub-pages).
- **Basecamp's home page runs its own 21-question FAQ-style features recap** ("Features Q&A" —
  21 capability questions, every answer "Yes") as a distinct, real alternative to both a prose
  feature list and a Descript-style staged carousel — a format none of the corpus's prior
  passes had named, sitting between "feature grid" and "staged narrative."
- **WebFetch's markdown conversion is a real, repeated methodological limit this pass** —
  footer content and nav dropdown markup were reliably extracted for most sites but silently
  truncated or unresolved for others (Craft's footer, Zed's/Craft's exact Product-nav
  mechanism) even on a second, more targeted attempt. Recorded as an honest gap per site above
  rather than filled in with a plausible guess; a follow-up pass with a real browser (outside
  this discovery agent's tool restriction) could close it if the detail ever becomes
  load-bearing.

### Honest limits of this pass

Favicon and OG-image artwork could not be confirmed for any site (tool limitation, stated
above). Craft's and Zed's exact Product-nav mechanism (link vs. dropdown, and any hidden
`/product` URL) is unresolved after two attempts each. Scrivener's and Craft's header logo form
could not be visually confirmed from the fetched markup. No site's screenshot-framing or
section-padding numbers were re-measured this pass — that layer already exists, in more
precise, DOM-measured form, in `reference/website-spec-pages-2026-08-30.md`, and re-deriving it
here would have duplicated rather than extended the corpus.

### Q4 (added mid-pass, same date) — does each site's marketing page visually match its own app?

A fourth question, added after the first three landed: does the SITE's palette and typography
mirror the actual APP's, or does the site run its own separate marketing look? **Stated
honestly up front: this pass's tools (`WebFetch`'s HTML→markdown conversion and `WebSearch`)
cannot reliably read computed CSS colors, webfont `@font-face`/`<link>` declarations, or sample
pixel colors from screenshot images** — repeated direct attempts (Linear, Zed, iA Writer,
Obsidian, Bear) each returned "not visible in the provided content," a real, repeated tool
limit, not a per-site negative result. What follows is graded by confidence and sourced
per-fact; nothing below is a guess dressed as a measurement.

**Confirmed, multiple independent corroborating sources — the site matches the app:**

- **Linear** (linear.app, checked 2026-08-31): third-party design teardowns agree closely —
  [Fonts In Use: "Inter UI in action on linear.app"](https://typ.io/s/2jmp), a detailed
  [DesignMD benchmark](https://designmd.cc/benchmarks/linear) stating *"Linear's primary
  typeface is Inter Variable... used at a remarkable range of weights from 300 through 510
  (Linear's signature weight) to 590,"* and a [Medium teardown](https://medium.com/design-bootcamp/the-rise-of-linear-style-design-origins-trends-and-techniques-4fd96aab7646)
  describing *"a near-black canvas (#08090a)... punctuated by a single brand accent: Linear's
  signature indigo-violet, used sparingly and intentionally on CTAs, active states, and brand
  elements"* — and states this design language is used "across both Linear's app and marketing
  website." **One real nuance worth keeping, not smoothing over**: the actual product
  screenshots embedded on the homepage (re-checked directly this pass) show the Linear APP
  itself in its **light** theme (issue lists, roadmap view, code-review diff — light background,
  dark text) while the SITE's own chrome around those screenshots is dark, near-black. The
  match is at the level of typeface + accent colour + design language, not "the site is a dark
  screenshot of the app" — the site picked its own (dark) presentation mode independent of
  which theme the embedded screenshots happen to show.
- **Apple — Final Cut Pro** (apple.com/final-cut-pro): confirmed via
  [Apple's own developer font documentation](https://developer.apple.com/fonts/) and multiple
  independent explainers (e.g. [fontfinder.app](https://fontfinder.app/guides/what-font-does-apple-use))
  that **SF Pro is the single system typeface used identically across apple.com marketing pages
  and the native macOS/iOS UI, including Final Cut Pro's own interface** — a first-party,
  platform-level convention (not a per-app choice) that guarantees the marketing site and the
  app always share type.

**Partial evidence, real but not fully confirmed — flagged by confidence, not stated as fact:**

- **Bear** (bear.app): the APP side is well documented — its default theme is literally named
  **"Red Graphite,"** with accent colour **`#D14C3E`**, described directly in a design writeup
  ([Rands in Repose](https://randsinrepose.com/archives/bear-an-elegant-combination-of-design-whimsy-and-voice/)),
  and Bear shipped its own custom typeface, **Bear Sans**, in 2023, replacing Avenir Next
  ([Bear's own blog post, "Meet Bear Sans"](https://blog.bear.app/2023/08/learn-about-our-new-custom-font-bear-sans/)).
  What is NOT confirmed this pass: whether bear.app's own marketing page uses that same red
  and that same Bear Sans typeface for its own headings — the direct `WebFetch` check of the
  live page returned no detectable colour or font-family information (the tool limit stated
  above). Plausible given brand consistency and general recollection of the site's own warm-red
  accent, but recorded here as **unconfirmed, not measured**, per the honesty rule.
- **Obsidian** (obsidian.md): the APP side is well documented — purple is confirmed as
  Obsidian's own default accent colour, independently corroborated by the
  [Obsidian community forum](https://forum.obsidian.md/t/changing-the-purple-is-obsidians-default-theme/16775)
  itself being titled around "the purple is Obsidian's default theme." The SITE's own brand
  mark (fetched this pass, Q2 above) is confirmed to be a **purple gradient SVG**
  (`obsidian-logo-gradient.svg`) appearing in the site's own header — so the logo itself
  carries the same purple identity as the app's own default accent. Whether the site's
  **button/CTA colour** (not just the logo) also uses that purple, versus a neutral
  grayscale-with-purple-only-in-the-logo palette, could not be confirmed — the direct check
  returned no detectable button colour. Recorded as a real, logo-level partial match with the
  button-level claim left open.
- **Things** (culturedcode.com/things): both the app and the site are broadly associated with
  blue in general recollection and search results, but no source found this pass states a
  specific shared hex value or confirms the site's CTA colour matches the app's own blue
  precisely — recorded as a plausible but unconfirmed partial match, weaker evidence than Bear
  or Obsidian.
- **Zed** (zed.dev): the brand page (Q2 above) states the official brand blue is **`#1348DC`**.
  A direct fetch of the live homepage found Tailwind utility class names (`bg-blue-600`,
  `hover:bg-blue-700`) attached to interactive elements — which, IF the site uses Tailwind's
  stock blue scale unmodified, would not be the same hex as the stated brand blue (Tailwind's
  default `blue-600` is `#2563eb`, a different, more saturated blue than `#1348DC`). This is
  flagged as a **possible divergence, not a confirmed one** — many teams retheme Tailwind's
  colour tokens to match their own brand hex under the same class names, so the class name
  alone doesn't prove the rendered colour; genuine uncertainty, stated honestly rather than
  resolved either way.

**Not independently confirmed this pass, tool-limited — an honest gap, not a negative
result:** iA Writer (ia.net — searches for the site's own body typeface returned nothing
specific; iA Writer's famous in-app typefaces, iA Writer Duospace/Mono/Quattro, are
well-documented, but whether the ia.net marketing site itself sets its own headings/body in
that family or a separate conventional sans could not be confirmed by either tool),
Ulysses, Scrivener, Craft, Ghost, Panic, Basecamp, Descript, and Adobe Premiere (a search for a
direct site-vs-app colour/font comparison returned no citable source; Premiere's own app UI is
widely known to run a near-black interface, but no source this pass confirms or denies whether
adobe.com's Premiere marketing page adopts that same palette or Adobe's separate corporate
red/Adobe Clean system).

**Pattern, tallied honestly:** of the 13 sites in the set, **2 are confirmed, well-sourced
matches** between site and app (Linear, Apple — both cases where the match is a deliberate,
documented, platform- or company-wide design-system decision, not a coincidence), **3 have
real partial evidence pointing toward a match** (Bear, Obsidian, Things — each has a
well-documented app-side brand colour that plausibly, but not confirmably, carries onto the
site), **1 has a specific, flagged possible divergence** (Zed's site utility-class blue versus
its stated brand hex), and **7 are genuine unconfirmed gaps** given this pass's tools. **No
site was found to deliberately run a marketing look that contradicts or ignores its own app's
identity** — every confirmed or partially-confirmed case points toward alignment, never away
from it, which is itself a real (if incompletely sampled) directional signal. The honest
statement for the decision this informs: **the evidence collected supports "the site should
carry the app's real brand colour and, where practical, its typeface" as the pattern among the
cases this pass could verify — but the sample that could be verified is small (2 strong, 3
partial, out of 13), and the claim should be held at that confidence, not overstated as a
near-universal law the way the Q1/Q2 findings above could be.** A follow-up pass with real
browser rendering (`getComputedStyle`, actual pixel sampling of screenshots) — outside this
discovery agent's tool restriction — is the concrete next step if a firmer number is needed
before Katib locks its own site-vs-app colour/font decision.

---

## Fifth pass — 2026-08-31 (late): hero composition, footer social rows (live reads during the owner's look-pass)

Four targeted live measurements, each taken to settle a specific owner-flagged surface the
same night; kept whole per the research-once rule.

- **Apple Final Cut Pro** (apple.com/final-cut-pro, read live 2026-08-31, WebFetch +
  getComputedStyle in-browser): the hero renders the **app icon 54×54 ABOVE the headline**
  (`icon_final_cut__…_large.png`), and the headline computes `text-align: center` (checked at
  a ~976px viewport; h1 26px is the small name line, the display line sits below it). Media
  follows the centered text block full-width. The page's standalone text bands center as
  well ("classic centered design pattern" per the read). This is the reference class's one
  live example of the product MARK inside the hero.
- **Obsidian** (obsidian.md, read live 2026-08-31): the current hero is **text-only,
  single-column** — headline "Sharpen your thinking.", subline, two download CTAs, **no logo
  or graphic in the hero** (the old gem-graphic hero is gone). Its FOOTER carries a
  dedicated **"Follow us" row of social ICONS** (Discord, X, Bluesky, Threads, Mastodon,
  YouTube, GitHub) after the link columns, before language/copyright.
- **Linear** (linear.app, read live 2026-08-31): footer social is a **"Connect" column of
  TEXT links** (X, GitHub, YouTube, Slack-community) — the other real form.
- **Decision context (recorded where applied):** Katib's hero had blended Adobe's stacked
  shape with Linear's left-alignment — a composition none of the measured pages ships
  (Adobe centers stacked text; Linear's left-align belongs to its split hero) — and the
  owner caught the empty half on sight. The hero now takes the centered stack with the
  identity symbol at Apple's measured 54px; standalone (no-media) bands center; media bands
  keep the left editorial column. The footer takes Obsidian's icon-row form because it
  leaves the owner-ruled three-column set untouched.

Found along the way: Obsidian's hero redesign means the corpus's earlier gem-graphic
description of obsidian.md no longer matches the live site; treat pre-2026-08-31 Obsidian
hero notes as historical.
