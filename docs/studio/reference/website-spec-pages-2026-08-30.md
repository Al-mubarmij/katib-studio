# Katib Studio public website — per-page BUILDABLE anatomy

_Banner, 2026-09-11 (ADR 0221): history. It specs a standalone Product page and a ten-page site that ADR 0151's addenda 10h and 11b removed. Its precedent measurements still hold; its page set does not. The live record is ADR 0151 and `apps/web/src/pages`._

Method: live browser fetch + in-page JavaScript measurement (`getBoundingClientRect` on headings and media, not just text extraction), so layout claims below — column counts, pixel pitches, aspect ratios, stacking order — are read off the real rendered DOM, dated **2026-08-30**, not inferred from prose. Where a claim rests on general/prior knowledge rather than a measurement taken this pass, it says so. Colour, final copy, and typography are out of scope, per the brief.

This document goes deeper than — and in one place **corrects** — the existing corpus (`docs/studio/research/website-marketing-site.md`, `website-page-grounding.md`, `d10-about-page-grounding.md` in this scratchpad). It does not re-derive IA, nav placement, or the About person-vs-product question; those are settled. It adds: the Apple/Adobe creative-studio precedent group (entirely absent from the prior passes), real layout numbers for the sites already cited, and a correction to how the "staged sections" pattern actually works in its most-cited precedent.

**Headline correction, stated up front because it affects a shipped file:** the prior grounding described Descript's Record→Edit→Refine→Share→Multiply page as validating a **vertically-stacked, alternating left/right zigzag** — which is what `apps/web/src/pages/en/product.astro` builds today (8 stations, each a `.step`/`.step-media` pair, alternating via CSS). Measuring Descript's real page this pass found something different: **it is not a vertical zigzag at all.** See §PRODUCT below for the measured mechanism and what it means for the shipped page.

---

## HOME

### Precedents transcribed

**Apple — Final Cut Pro** (apple.com/final-cut-pro, measured 2026-08-30, viewport 976×718)
- The **hero has no visible CTA button.** DOM order: a full-bleed background video starting at the very top of the content area (`top:139`, bleeding past the viewport edges) with two short text lines laid over/after it — `H1 "Final Cut Pro"` (small, 120px wide — a product-name locator, not the headline) then `H2 "Reel intelligence."` (the actual headline, 2 words, large type). The descriptive paragraph follows below. **The first purchase/trial CTA ("Try it free / Learn more") doesn't appear until the Creator Studio cross-sell block, well below the fold.** This is a real, measured example of a premium creative-studio hero that is pure brand statement + moving image, with the call-to-action deliberately deferred — directly useful evidence for a "restrained register" hero, since most SaaS homepages (Adobe Premiere, Linear, Descript, all measured below) put a button in the first viewport.
- Immediately after the hero: an **"Apple Creator Studio" cross-sell card** (not relevant to Katib, no bundle to sell).
- Then a **"Get to know Final Cut Pro." overview section**: one H2, followed by six short one-line labels (Video Creation · Video Editing · AI features… · Titles, Transitions & Effects · Audio Editing · Workflows) sitting directly above a **horizontally-scrolling filmstrip of six tall (400×480) real device-photography images**, one per label — confirmed via measurement: `top:1677`, left offsets `-68, 260, 588, 1008, 1290, 1618` (a `flex` row wider than the viewport, i.e. a swipeable strip). This functions as a **visual table of contents**: each thumbnail previews the detailed section that follows further down the page, labelled the same way. This is a distinct, real, buildable pattern — an "overview strip that mirrors the page's own section order" — separate from the staged-sections mechanism used on the Product-type pages (see PRODUCT below).
- Every real screenshot on this page is **device-context photography**, confirmed by alt text: *"MacBook Pro 16 showing color grading tools, woman in yellow…"*, *"iPad Pro 13 screen, edit of driving video…"* — i.e., Apple never shows a bare cropped UI screenshot; it always shows a device (or a device edge) in a lightly art-directed scene. This is a real, citable convention, distinct from the bare-UI-screenshot convention used by Linear/iA Writer/Descript (see PRODUCT below) — flagged because it is a genuinely different choice a builder could make, not a universal law.

**iA Writer** (ia.net, measured 2026-08-30)
- Hero: headline + subheadline, and the product screenshot is shown **inside a phone-device frame** (confirmed visually), mid-document, with a software keyboard visible below it and the surrounding paragraph text faded (Focus Mode) — i.e., iA Writer's hero screenshot is also device-framed, not bare, matching Apple's convention rather than diverging from it.
- The iA Writer About page (ia.net/about-us, measured) has exactly **one photo on the whole page** — a full-bleed office-interior image at the very top (bleeds to `left:-19`, i.e., edge-to-edge) — then long single-column prose, then a small two-logo awards row near the foot. This is evidence that **the "real photo" convention on a serious/premium site does not mean "many screenshots everywhere"**; iA Writer uses exactly one image, of a place, not the product, for its most personal page.

**Linear** (linear.app, from the existing corpus, re-cited for the shape not re-measured this pass): headline + subheadline immediately followed by two large real-UI screenshots, then a staged Intake→Build→Ship rhythm section. Corpus already covers this in adequate depth; not re-fetched.

**Obsidian** (obsidian.md, from the existing corpus): text-only hero (no screenshot at all in the first viewport), then a 3-point manifesto later on the page. Also adequately covered already.

### Recommended Katib Home anatomy (buildable against `apps/web/src/pages/en/index.astro`)

The shipped page already has the right skeleton — hero-split (text left, figure right) → 4-frame journey strip (`.steps`/`.step`/`.step-media`, reused from the same pattern as Product) → a "your work stays on your device" plain-principle block → "who it's for" closing CTA. What this pass adds, concretely:

1. **Hero.** Keep the CTA in the hero (`Open Studio` + `See the journey`) — Apple's CTA-deferred hero is real but is not the load-bearing precedent for Katib's own already-decided IA (a zero-install web app with exactly one real action benefits from stating it immediately, closer to Adobe Premiere's pattern: contained, centered text hero with the buttons directly beneath it, then a full-bleed screenshot below — Adobe's hero is `H1` + paragraph + two buttons, all in a **centered, ~801px-wide contained column** at their measured viewport, with the **hero screenshot placed in its own following block, full-bleed edge-to-edge** (`top:495, left:0, width:961` — no side margin) rather than beside the text. Katib's current `hero-split` (text-and-image side-by-side) is closer to iA Writer/Linear's convention than Adobe's stacked one — both are real, precedented shapes; no change needed, just noting Adobe's stacked-then-full-bleed alternative exists as a documented option if the side-by-side hero ever fights the phone hand-off screenshot's tall (`shot-slot tall`, 9:16) aspect ratio on narrow screens.
2. **Overview strip, before the detail.** Apple's "Get to know Final Cut Pro" six-thumbnail filmstrip is a real, reusable idea Katib doesn't currently have anywhere: a short, horizontally-scrollable row of small thumbnails, one per major section, sitting between the hero and the detailed journey strip — **it previews the site's own structure**, the way a table of contents does. This is optional polish, not a gap that needs fixing (the 4-frame `.steps` block already does the "staged overview" job) — flagged as a real pattern to consider if the journey strip ever needs a shorter, thumbnail-only summary above it.
3. **The "one photo, not many" lesson for About carries a converse lesson for Home:** Home is the one page where screenshot density is expected and precedented (iA Writer, Linear, Apple all show real UI in the first two screens) — keep real screenshots in the hero and the journey strip; don't thin them out in the name of restraint. Restraint on this site means deferring **marketing spectacle** (autoplay video backgrounds, cinemagraphs, parallax), not deferring **evidence** (real screenshots). Say this explicitly if it's ever questioned: Apple's own restrained hero still uses a real, moving, full-bleed video — the register lesson is "no invented visuals," not "no visuals."
4. **Device-framing is optional, not required.** Apple/iA Writer frame screenshots inside a device; Linear and Descript (measured below) use bare cropped UI screenshots with no device chrome. Both are real, shipped conventions among the comparables. Katib's own `shot-slot`/`shot-slot tall` placeholders don't currently specify either way — this is a genuine open choice with precedent on both sides, not a gap.

---

## PRODUCT — the key page

### Precedents transcribed, in full section-by-section detail

**Apple — Final Cut Pro** (apple.com/final-cut-pro, measured 2026-08-30). After the hero and the six-thumbnail overview strip (§HOME), the page is organized into **five repeating major topics** — Video Editing → Intelligence → Titles/Transitions & Effects → Sound Editing → Workflows — plus an iPad-specific section and a closing FAQ. Each major topic follows the **same internal template**, confirmed by measuring three of the five in full:

1. A short kicker (the topic name, e.g. "Video Editing") + a punchy H2 (e.g. "Storytelling, simplified.") + one lead paragraph.
2. Sometimes a large, wide banner image or video directly under the lead (one measured at 734×300, a ~2.45:1 cinematic crop).
3. A **repeating "feature tile" grid component**, used identically across every major topic (measured 3 times, always the same shape): **3 or 4 equal-width columns**, column pitch a constant **280px** (`left: 38, 318, 598, 878…`), each tile = one portrait/card image on top (measured 260×316, roughly a 4:5 ratio — device-context photography, e.g. *"Skateboarder jumping on ramp, demo of automatic movement tracking"*) → a short bold one-line H3 below it → a one-sentence description. This is the single most load-bearing, reusable component on the whole page — it is used for "Magnetic Timeline / Magnetic Mask / Automatic captions," then again for "Track movement / Color grading / Slow motion / Reframe," then again for "Graphics / Titles / Effects / Color grading" — same grid, same card shape, different content every time.
4. Occasionally, a **paired tab-swap sub-feature**: two short labelled captions (e.g. "Visual Search" / "Transcript Search") that share one demo area, switching the media rather than showing two side-by-side (measured: both images occupy the identical `left:0` box, sequentially, not two columns) — a real, distinct micro-pattern from the 3/4-up grid, worth naming separately since it's easy to conflate with "two columns."
5. Closing FAQ accordion (8 questions, plain accordion, no styling flourish) before the footer.

**Adobe — Premiere Pro/Premiere** (adobe.com/products/premiere.html, measured 2026-08-30). Structurally different from Apple's tile-grid approach, and this is the important finding for Katib:

1. Contained, centered hero (H1 + paragraph + pricing line + two buttons: filled "Buy now" / ghost "Free trial"), all inside an ~801px column.
2. **One full-bleed screenshot directly below**, edge-to-edge (`top:495, left:0, width:961`).
3. A small **beta-feature callout card** (boxed, not full-bleed: `left:80, width:801`).
4. **Five staged sections — Editing → Color → Audio → Effects → Titles — each is a plain vertical stack: kicker-less H2 + one short paragraph, then ONE single, horizontally-centered video demo below it** (measured repeatedly: every stage's video sits at the identical `left:249, width:464`, i.e. centered in the contained column — **not left, not right, not alternating**). Every one of the five stages repeats this exact non-alternating, single-column, text-above-media order. **There is no zigzag anywhere on this page.**
5. After the five stages: a smaller, secondary **"Explore Adobe Premiere features" grid** — six compact cards, 3 columns × 2 rows (measured `left: 80, 357, 634`, pitch ~277px — nearly identical column pitch to Apple's, likely just common grid math), each a small 245×138 image + H3 + one line. This is a **hybrid**, not a pure staged page and not a pure feature-tile catalog: **staged narrative first (the five real production stages), a compact supplementary grid second** for AI extras that don't fit the staged story. This nuances the existing corpus's blanket "avoid trailing feature-catalogs" advice — Adobe's real page shows that a *small, secondary* grid after a *substantial* staged narrative is a real, legitimate pattern, distinct from Basecamp's all-grid, no-narrative page (still the right counter-example to avoid as the *primary* shape).
6. Then: pricing cards (2-column, not relevant to Katib — no pricing page, ADR 0151), a cross-device continuity section (full-bleed image + text), a partner cross-promo banner, a 9-item FAQ accordion, and several bottom-of-page cross-sell modules (community gallery, beta download, Firefly cross-sell) that are Adobe-portfolio-specific and not a fit for a single-product site like Katib's.

**Descript** (descript.com, measured 2026-08-30) — **correcting the existing corpus's account of this precedent.** The get_page_text content matches what was already transcribed (five stages, "01 Record… 05 Multiply", each with 4 bullet capabilities) — but the actual DOM mechanism is not a vertically stacked, alternating set of page sections. Measured directly:
- All five stage headings (`Record, Edit, Refine, Share, Multiply`) sit at the **identical vertical position** (`top:2438`), spaced horizontally at a constant **680px pitch** (`left: 201, 881, 1561, 2241, 2921`).
- Walking the DOM confirms why: the immediate wrapping element is `<div class="flex gap-[var(--card-gap)]">` with `scrollWidth: 3360` inside an `overflow-hidden` parent — **a horizontally-scrolling card carousel**, not a vertical list. CSS variables (`--card-w`, `--arrow-inset`) confirm arrow-navigable carousel controls exist.
- Each individual card (measured: `640×520`, fixed height) is internally a **two-column flex row**: left column fixed at `420px` = step number ("01", accent colour) → H3 stage name (large display type) → lead paragraph → **four small icon+label bullets** (24×24 icon, one line each) stacked vertically; right side = **one screenshot, 560×320 (≈16:9), always on the right, never alternating.**

**What this means concretely:** Descript's real page is (a) a horizontal, arrow-navigated carousel of five wide cards, not a vertical scroll of five sections, and (b) inside each card, text is always **left**, screenshot always **right** — there is no left/right alternation anywhere in this precedent either. **Between the two most-cited "staged, workflow-based" precedents (Apple's tile-grid-per-topic and Adobe's stacked-centered-per-stage) and the one explicitly named as the closest domain match (Descript's horizontal fixed-side carousel), none of the three supports a vertically-stacked, alternating left/right zigzag.** That specific shape — which is what `apps/web/src/pages/en/product.astro` currently builds for its eight stations — does not trace to any of the three real sources it was meant to be grounded in. The *principle* it correctly captured ("organize by the writer's stage of work, not by feature name") is real and well-supported by all three. The *mechanism* (vertical stack, alternating sides) is not; it should be understood as an invented detail layered onto a real principle, not a transcribed one.

**Two real, precedented alternatives to fix it, in order of how closely they match Katib's existing markup:**
- **Adobe's shape (lowest-effort fix):** keep the current vertical, one-stage-per-section flow, but drop the alternation — every stage's screenshot sits in the same fixed position relative to its text (e.g., always below the lead paragraph, centered, as Adobe does; or always to the same side, never mirrored). This requires touching only the CSS (removing whatever rule flips `.step`/`.step-media` order) and is the most direct real-precedent fix for the existing file.
- **Descript's shape (closer to the "closest domain match" precedent, more build effort):** convert the eight stations into a horizontally-scrolling, arrow-navigated card carousel, each card fixed-width, text-left/screenshot-right, non-alternating. This is the more faithful transcription of the single most-cited precedent but is a materially different component (carousel + arrow controls + fixed-height cards) than what exists today.

Either is a legitimate, precedented correction; a same-order vertical stack (Adobe's shape) with no alternation is the smaller, more honest fix given the existing file and should be the default recommendation unless there's a specific reason to prefer the carousel.

**Linear Method** (linear.app/method, from existing corpus, not re-measured): organizes prose into two phases with a numbered sidebar nav — a legitimate precedent for **in-page jump navigation** if Katib's eight-station page ever gets long enough to need one, independent of the zigzag question above.

**Counter-example, confirmed still correct to avoid:** Basecamp's `/features` page — 17 unordered feature tiles, no staged narrative at all. Still the right thing to point at if anyone proposes an all-grid Product page for Katib.

### Recommended Katib Product anatomy (buildable against `apps/web/src/pages/en/product.astro`)

1. **Fix the mechanism, keep the principle.** Remove the left/right alternation between `.step` and `.step-media`; adopt a single, consistent order for all eight stations (screenshot in the same position — beside or below the text — every time), matching Adobe Premiere's real, measured, non-alternating pattern. This is a small, scoped CSS/markup change, not a redesign.
2. **Keep the eight stations, in the writer's-work order already chosen** (brief → page → structure/timing → marks → versions/takes/cuts → packaging → hand-off → your work is protected) — this ordering principle is the one genuinely, triply-precedented finding (Apple, Adobe, Descript all organize by the creator's real stages, never by feature name), and nothing above changes it.
3. **Optional, real, and precedented if the eight sections ever feel repetitive:** borrow Apple's "feature tile" grid for the *sub-points inside* a station (e.g., under "Mark production intent," a 3-up tile row for Shorts / on-screen text / delivery cues, each a small image + one-line label) — the same reusable-component idea Apple applies five times on its own page. Not required for launch; a real, available upgrade path.
4. **Do not add a trailing feature-catalog as the page's primary shape** (Basecamp's counter-example still holds) — but a **small, secondary grid after the staged sequence is legitimate** if Katib ever needs to surface capabilities that don't map to one specific station (Adobe's real "Explore more features" hybrid). Not needed today; the current page correctly ends the staged sequence with a closing CTA and nothing else.
5. **Screenshot convention:** either bare UI screenshots (Descript/Linear) or device-framed photography (Apple/iA Writer) — both real; Katib's `shot-slot` placeholders don't need to pick yet, but whichever is chosen should be applied **consistently across all eight stations**, the way every precedent checked applies one convention uniformly down its own page.
6. **"Open Studio" CTA and the phone wall (ADR 0150).** The shipped app already gives phone visitors an honest, plain wall ("Katib Studio needs a bigger screen") the moment they open it — that is where the honesty obligation is actually discharged, not on the marketing page. Nothing on Product (or Home, or Handoff) needs device-conditional CTA logic; the one thing to avoid is marketing copy that implies the studio itself is usable on a phone (it currently doesn't, and shouldn't start).

---

## HANDOFF

This remains the page with the least direct precedent — confirmed again this pass; no better analogue was found. The existing corpus's two-mechanic recommendation (GitHub's browsable-content-with-provenance + StudioBinder's live-populated-sample-link) stands. What this pass adds is a bit more layout specificity for the GitHub mechanic, plus one honest caveat about how far that specificity can be trusted.

### Precedent, re-checked

**GitHub repository page** (github.com/microsoft/vscode) — attempted to re-measure this pass; the live page renders through a client-side app shell (`<react-app>`) that resists simple DOM measurement the way the static pages above didn't, so **exact column-width numbers were not reliably reproducible this pass** (stated honestly rather than guessed). What's certain from both this attempt and general, verifiable structure of the page (confirmed via the rendered heading order captured: repo name/description → "Latest commit"/"History" → "Folders and files" → a `README/Code of conduct/Contributing/MIT license` tab strip → the rendered `H1` document content itself): the page's real anatomy is **a top identity strip (name, description, stats), then a file browser, then the rendered document content inline (not a download), then a visible provenance block (license, contribution guidelines, commit history) sitting beside or directly below the content** — file tree and metadata are peers of the content, not a separate destination. This confirms the existing corpus's prose description; it does not add exact pixel proportions, which is the honest limit here.

### Recommended Katib Handoff anatomy (buildable against `apps/web/src/pages/en/handoff.astro`)

The shipped page already does the right thing structurally: hero (plain statement of what's received) → a browsable file list (`<ul class="list-plain">` of the eight packet items, each `<code>filename</code> — one-line note`) → an honest-limits section. Concretely, to move this from "list" to "browsable" per the GitHub mechanic once the real sanitized sample (D14) lands:

1. **Each packet-list item should become a real link into the actual sanitized artifact**, not just a styled list — the load-bearing GitHub lesson is "content rendered in place, not downloaded." A `start-here.html` that visitors can actually open (as the current copy already promises: "The index page — open this first") is the concrete target; the other seven rows become links into that same browsable folder once it exists.
2. **A provenance line belongs directly beside the file list, not only in a separate "honest limit" section further down** — GitHub keeps the license/commit/contributor facts adjacent to the content, not on a separate about page. The current `handoff.astro` already states "what it is, when it was made, that it is a real project, sanitized" in its closing section; moving a short version of that line to sit immediately next to the file list (not just at the page's end) would match the precedent more closely.
3. **StudioBinder's mechanic (a live, populated instance you click into) is the aspirational target for D14**, not achievable from static copy alone — flagged, not solved, here.
4. **This is still, honestly, the one page with no close comparable-industry precedent.** Budget real design review time here specifically, as the prior pass already recommended.

---

## STANDARD

### Precedents, layout-level detail added

**Keep a Changelog** (keepachangelog.com/en/1.1.0/, measured 2026-08-30): single **centered, narrow column** for the entire document — no sidebar navigation despite the page being long (measured content column ~315px at a narrow viewport; the pattern that matters is "single column, no sidebar," not the exact pixel width). Masthead (title + tagline) sits in its own slightly wider/centered block at the very top, then every subsequent H3 section runs at the same measure straight down the page. This confirms: **a spec/manifesto document does not need in-page navigation to feel usable** — it relies on being short enough to scroll, and on plain H3 section breaks.

**12factor.net** and **Basecamp's Shape Up** — content-level detail already thorough in the existing corpus (numbered I–XII list with per-item pages; Shape Up's multi-chapter book structure with a footer breadcrumb back to the parent site). Not re-measured this pass; nothing in their layout contradicts the single-column, no-sidebar finding above.

### Recommended Katib Standard anatomy (buildable against `apps/web/src/pages/en/standard.astro`)

The shipped page already matches this shape closely: version+status masthead (`Version 0.1 · draft`) → H1 → framing paragraph → numbered checklist (`<ol class="rule-list">`) → sourcing statement. Nothing here calls for a structural change — the one thing worth stating plainly: **keep it single-column, no sidebar, no in-page jump nav**, even as the checklist grows, matching all three precedents' real practice. If the checklist ever gets long enough that a reader loses their place, the precedented next step is Keep a Changelog's own device — clear, short H3-level subheadings within the list — not a sidebar.

---

## ABOUT

Content/tone question already settled (`d10-about-page-grounding.md`, D10, product-led). This pass adds **layout** detail the earlier grounding didn't cover, and it points the same direction as the content decision: **About is the one page on the site that should carry the LEAST visual weight.**

### Precedents, layout-level detail

**Zed** (zed.dev/about, measured 2026-08-30): **pure single-column text.** Every heading (H1 "Our Vision," four belief-statement H2s, "Our Investors") sits at the identical narrow left margin — no side-by-side text+image sections anywhere on the page. The only images on the entire page are **two small investor-logo marks** (112px wide), stacked, near the foot. No product screenshot, no team photo, no hero image at all.

**iA Writer** (ia.net/about-us, measured 2026-08-30): **exactly one photograph on the whole page** — a full-bleed office-interior image at the very top (bleeding edge-to-edge past the content margin), then long single-column prose with no further images until a small two-badge awards row near the foot (146/148px logos, side by side).

**BBEdit / Bare Bones Software** (barebones.com/company — content already transcribed in `d10`, ~80 words total): too short to carry any real layout beyond a single short paragraph block; no images at all is the reasonable inference from its length, consistent with the "About carries the least visual weight" finding above (not independently re-measured this pass).

**Panic** (panic.com/about — already transcribed in `d10`): institutional-voice, product-portfolio-as-credibility; the earlier pass did not measure its layout, and it was not re-fetched this pass since it's the least load-bearing of the four precedents for Katib's already-decided product-led direction.

### Recommended Katib About anatomy (buildable against `apps/web/src/pages/en/about.astro`)

The shipped page already matches this well: single-column hero paragraph → a plain principles list (`<ul class="rule-list">`) → a one-line contact block. What this pass confirms and sharpens:

1. **No product screenshot belongs on this page.** Every product-led precedent measured or transcribed (Zed, iA Writer, BBEdit) keeps About nearly or entirely image-free — a sharp, real contrast to Home/Product's screenshot density. If Katib's About ever gains an image, the two real precedents for what kind agree: **a place** (iA Writer's office) or **a small credibility mark** (Zed's investor logos, iA Writer's award badges) — never the product itself and never a founder portrait (neither precedent uses one, consistent with the product-led, name-as-plain-fact decision already made).
2. **Keep it short and single-column** — no sidebar, no grid, matching Zed's and the shipped page's own current shape. This is the one page where "restrained" plausibly means "visually minimal," not just "no invented visuals."

---

## HELP

Entirely new precedent group this pass — the existing corpus covered only Bear/Obsidian/Things (all indie note-taking tools); the brief specifically asked for Apple Support and Adobe Help/Support, which had not been checked before.

### Precedents transcribed

**Apple Support — product-specific landing** (support.apple.com/final-cut-pro, measured 2026-08-30):
- No hero imagery, no marketing copy — plain H1 ("Final Cut Pro Support") then straight into content.
- **A 2-column card grid** (measured: `left: 135, 509`, ~318px wide each, ~374px pitch), each card = a short H3 + one-sentence description + **one or two platform-specific links** (e.g., "Get help for Mac" / "Get help for iPad" as two separate buttons under one card, not one generic link) — the platform split is a real, concrete pattern worth naming: Apple never writes one generic "learn more," it names the destination per platform whenever the product spans more than one.
- **Category order:** Install/update → troubleshooting ("If Final Cut Pro isn't working") → account/password → subscription management → **media formats & camera compatibility** (a reference/compatibility category none of the indie-tool precedents had, because Apple's product touches hardware) → cross-sell (Creator Studio) → a task-specific how-to ("Move a library") → **User Guides** (a distinct, separate category from the troubleshooting cards above it, linking to the full manual).
- **Search sits near the BOTTOM of the page** ("Search for more topics"), not at the top — a real, measured divergence from the earlier corpus's assumption (built from Things Support specifically) that Help pages are search-first. Apple's real order is: browse the categorized cards first, search as a fallback, then **escalate** — "Apple Communities" (peer forum) → "Still need help?" (direct contact) → a Support-app cross-sell — as the last resort, in that order.
- Footer for this section of the site is its own 4-column set (Product Support / Service and Repair / Resources / Connect), distinct from the main marketing-site footer — not directly relevant to Katib's single small footer, noted for completeness.

**Adobe Help — product-specific landing** (helpx.adobe.com/premiere-pro.html, measured 2026-08-30):
- H1 ("Premiere Help") with no marketing copy, immediately followed by a **"What's new" row** — roughly a dozen short feature-update links in a horizontal list/pill row (release-notes-as-help-content, a category none of the indie precedents had either).
- A **2-column category box** ("Get set up" | "Troubleshooting"), each with **3 named sample articles + a "View more [category] articles" link** — i.e., each category teases 3 real article titles rather than just naming the category, then defers the rest behind one link. This is more concrete than Bear/Obsidian/Things' plain category tiles.
- A full-width **"Popular articles" list**: ~9 entries, each a real article title + one plain sentence in a consistent "Learn how to…" register — functional, zero sales language, exactly matching the existing corpus's finding for the indie tools, now confirmed for a large enterprise product too.
- Closing: a soft product cross-sell ("Craft the perfect story with Premiere" + "Open the app"), then an **"Other popular apps" cross-sell row** (Acrobat, Stock, Firefly, Photoshop, Illustrator) — both irrelevant to Katib's single-product site, noted only because it shows even a pure-support page ends on a product nudge, which Katib's own Help page already does ("Still stuck? hello@katibstudio.com" is the equivalent honest version, a contact line rather than a product pitch).
- **A "Was this page helpful? Yes, thanks / Not really" micro-widget** at the very end of every article-adjacent page — a real, concrete, low-effort feedback mechanic worth citing as an available future addition once Katib's Help articles exist, not needed for the current one-page landing.

### Recommended Katib Help anatomy (buildable against `apps/web/src/pages/en/help.astro`)

The shipped page's `.card-grid` of four category cards (Get started / Storage & safety / Languages / If something goes wrong) already matches the Apple/Adobe/Bear/Obsidian/Things convention well: no hero copy beyond one plain lead line, category cards, no sales language, a plain contact line at the end. This pass's additions:

1. **Bullet items inside each card should read like Adobe's "3 named articles" pattern once real Help articles exist** — the current plain `<li>` text items ("Start a project," "Where your work is stored," …) are already effectively this; when they become real links, keep them as specific task-titled links (Apple/Adobe convention) rather than collapsing to just the category name.
2. **The data-loss/recovery gap the earlier grounding flagged is confirmed again by both new precedents**: neither Apple's nor Adobe's Help landing has a clean, dedicated "how do I get my work back" category either (Apple's closest is "Reset your Apple Account password," which is account-recovery, not data-recovery; Adobe's closest is generic troubleshooting). Katib's existing "If something goes wrong" → "Data-loss emergency steps" item remains a real, deliberate improvement on the precedent set, not something to walk back.
3. **A 2-column layout (Apple's shape) is also legitimate** if Katib's four cards ever feel cramped in whatever grid width they currently use — both 2-column (Apple) and a wider tile grid (Bear/Obsidian/Things, and Katib's current `.card-grid`) are real, precedented options.
4. **The "Was this page helpful?" widget is a real, concrete, low-cost addition** worth flagging for whenever individual Help articles (not just this landing) get built — not an action item for the current page.

---

## Found along the way

- **Apple's device-framed screenshot convention vs. Descript/Linear's bare-screenshot convention is a real, two-sided choice**, not a single universal rule — both are shipped, premium, real. Katib's `shot-slot` placeholders should pick one and hold it constant across all pages once real captures land; the choice itself is outside this document's scope.
- **Apple's own hero has no CTA button in the first viewport at all** — the single clearest piece of evidence found this pass that "restrained register" and "immediate CTA" are not the same axis; Katib's existing choice to keep the CTA in the hero is still fine (closer to Adobe's pattern), this is just the citation for why a *quieter* hero would also have been legitimate, if that's ever revisited.
- **Descript's "01/02/03…" numbered-step device (accent-coloured index number above each stage name) recurs inside its carousel cards** — a small, real, reusable micro-pattern (a coloured two-digit index) independent of the larger carousel-vs-stack question, already present in Katib's own `product.astro` (`step-index`, `String(i+1).padStart(2,'0')`) — confirming that specific small detail is already precedent-matched even though the larger zigzag mechanism is not.
- **Adobe's secondary "Explore more features" grid uses almost the identical column pitch (~277px) as Apple's primary feature-tile grid (280px)** on completely different pages/companies — likely just common 12-column grid arithmetic rather than a deliberate shared convention, noted so it isn't mistaken for a meaningful cross-company pattern.
- **Apple Support's platform-specific link pairing** ("Get help for Mac" / "Get help for iPad" as two buttons under one card) is a real pattern Katib has no current use for (one project type, one platform — the web app), but is worth remembering if Katib ever ships a second surface (e.g., a future native app) that needs its own help track alongside the web app's.
- GitHub's live app-shell rendering resisted the same measurement technique that worked cleanly on every static/SSR page in this pass (Apple, Adobe, Descript, Zed, iA Writer, Keep a Changelog) — stated as a real methodological limit on that one precedent rather than papered over with an unverified number.

---

## What this document does not do

No final copy, colour, or typography was chosen. No page's IA or IA placement was revisited (all of that stayed as ADR 0151 and the prior grounding passes settled it). The About person-vs-product decision was not reopened. Pricing/Download's deliberate absence was not revisited. Where a real number couldn't be reliably reproduced (GitHub's exact column widths), that is stated as a limit rather than filled in with a plausible-sounding guess.
