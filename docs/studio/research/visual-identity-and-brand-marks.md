# Visual identity and brand marks

**Provenance:** the model that wrote this entry was not recorded — it predates the provenance rule (ADR 0159, 2026-09-03).

**Index summary (moved from INDEX.md on 2026-09-03):** a DISCOVERY pass on the owner's "think of the visual identity of this studio end to end... it needs to cover everything, in the app and outside." **The mark-type taxonomy is settled** (wordmark/lettermark/pictorial/abstract/mascot/combination/emblem); the genre survey (iA Writer, Notion, Obsidian, Figma, Linear, Descript, CapCut, plus an honest gap on Scrivener/Ulysses — no first-party source found) finds **zero of seven confirmed peers use a literal pen/quill/typewriter pictogram**, and that **real brands document a REDUCTION HIERARCHY rather than one mark doing every job** (Linear's own brand page states it outright: wordmark → logomark → chip icon; Notion's cube+N and Careem's wordmark-to-"wink" are the same pattern). The bilingual/Arabic angle surveys three live, real patterns — Al Jazeera's calligraphy-as-symbol (Diwani/Thuluth, ornate, broadcast-scale, not confirmed at favicon scale), Careem's matched dual-script wordmarks (not fused — a bespoke Latin+Arabic typeface pair), Anghami's script-neutral abstract mark — and confirms Katib's root **ك-ت-ب (k-t-b, "to write")** is a real linguistic asset (kitab/maktaba/kataba share it), not a stretch. Calligraphic-style legibility at small size is CONFIRMED to split real: Kufic (angular/geometric) "performs best across size ranges," Diwani/Thuluth read as luxury/heritage rather than serious-software and are hardest to shrink. **Brand palette vs product palette is MIXED, both real**: GitHub's own brand page explicitly restricts its mark to white/black/grey/green, never the product's own blue — Slack's aubergine brand color matches its product chrome closely — but both examples agree the brand palette is always a curated handful, never the full UI token system. The full surface-spec inventory (PWA maskable-icon 40%-radius safe zone from web.dev, Google favicon rules, GitHub org-avatar rounding, LinkedIn/YouTube/X profile and banner pixel specs, the 1200×630 OG-image standard) is transcribed with sources, several flagged as third-party-aggregator-sourced rather than confirmed against the platform's own current help page (two direct fetches 404'd). Feeds [`../reference/visual-identity-concepts-2026-08-27.md`](../reference/visual-identity-concepts-2026-08-27.md), which turns the landscape into five concept directions and a reasoned (not decided) recommendation. Checked 2026-08-27.

_Checked 2026-08-27, for the owner's ask: "get us the concept of the icon or logo of
Katib Studio... think of the visual identity of this studio end to end." This is
DISCOVERY research — method and quality were constrained, not the conclusions. It
feeds `reference/visual-identity-concepts-2026-08-27.md`, which turns these findings
into concept directions. This entry states landscape and specs only; it does not
choose a direction._

## 1. The mark-type landscape

**Verdict: CONFIRMED, standard industry taxonomy, consistent across sources.** Design
literature converges on the same seven mark types: **wordmark** (the name, typeset —
Google, Coca-Cola), **lettermark/monogram** (initials — IBM, HBO, CNN), **pictorial
mark/brandmark** (a literal picture — Apple, Twitter's bird), **abstract mark** (a
non-literal geometric form — Nike's swoosh, Pepsi's globe), **mascot**, **combination
mark** (symbol + wordmark, used together and separately), and **emblem** (mark
enclosed in a badge/seal shape, evokes tradition). Sources: [ebaqdesign, "The 9
Different Types of Logos in 2026"](https://www.ebaqdesign.com/blog/types-of-logos),
[VistaPrint, "7 Types of Logos and When to Use Them"](https://www.vistaprint.com/hub/types-of-logos),
[DesignRush, "Types of Logos You Need to Know in 2026"](https://www.designrush.com/best-designs/logo/trends/types-of-logos).
The standard advice for choosing among them: match the type to what the logo needs to
achieve and where it will be used — a short, distinctive name favors a wordmark; a
long or hard-to-say name favors a lettermark; a brand that needs to work symbol-alone
(app icons, favicons, social avatars) favors an abstract/pictorial mark or a
combination mark with a strong standalone symbol. No first-party AIGA/Pentagram
methodology page surfaced this pass (search returned only secondary design-blog
consensus, cited above) — this is a real gap, not filled by assumption.

**Genre survey — what writing/creator tools actually ship, transcribed, not assumed:**

| Product | Mark type | What it actually is | Small-size behavior | Source |
|---|---|---|---|---|
| **iA Writer** | Abstract/functional lettermark | A blue **caret** (▲-shaped text-insertion cursor) that iA's own writing describes as inheriting "the i and the caret (I)" — the company's own quote: "Carets are too small and simple for 3d tricks," and their stated philosophy is restraint — "It's easier to add a lot of glitz, shadows and blurs than taking them away." | Single strong glyph, survives to favicon size by design; iA states they tested extensively across sizes/contexts before shipping. | [ia.net, "Making Icons Fresh"](https://ia.net/topics/making-icons-fresh), [ia.net, "Design Takes Time"](https://ia.net/topics/design-takes-time) |
| **Notion** | Combination mark | A black-outlined cube/box with a heavy serif **"N"** on its front face, introduced 2016 by co-founder Ivan Zhao. The letter carries layered meaning — Notion, "notes," "navigation," "networked knowledge" — and the solid left edge implies depth/layering. | Heavy stroke weight reads at favicon/tab size; the cube+N reduces cleanly to a single glyph-on-shape at small sizes. | [DesignYourWay, "The Notion Logo History"](https://www.designyourway.net/blog/notion-logo/), [1000logos.net, "Notion Logo"](https://1000logos.net/notion-logo/) |
| **Obsidian** | Abstract mark (no letterform at all) | A faceted "flame"/shard shape evoking obsidian, the volcanic glass — Obsidian's own blog: "the new icon draws inspiration from obsidian... designed to remain legible in single-color applications," and explicitly "malleable — it can be personalized to reflect your favorite color scheme." Built internally, not by an agency. | Deliberately monochrome-first design; ships prebuilt recolors (Dracula, Nord, Solarized, etc.) as SVG/PNG/ICO/ICNS. | [obsidian.md/blog/new-obsidian-icon](https://obsidian.md/blog/new-obsidian-icon/) |
| **Figma** | Abstract mark | Five overlapping rounded shapes (circle/ellipse + rectangles) on a 40×40 modular grid, each shape standing for a facet of the product (creativity, collaboration, flexibility, community) — from Figma's own design-team account. | Colorful, five-part — the more complex end of the spectrum for small-size legibility (no letterform fallback found this pass). | [Medium/Figma Design, "Figma's new icon" by Chris Hamamoto](https://medium.com/figma-design/figmas-new-icon-49324fa00298) |
| **Linear** | Combination mark, with a documented reduction hierarchy | Linear's own brand page states the rule explicitly: **"The Linear wordmark should be used in all references to Linear as space allows"**; the standalone logomark is reserved for "tight layouts or logo-only grids"; a rounded-corner "chip" icon is used for social/company contexts. This is a first-party, citable example of a real lockup hierarchy (full wordmark → logomark → chip icon). | The hierarchy IS the small-size answer — it doesn't force one mark to do every job. | [linear.app/brand](https://linear.app/brand) |
| **Descript** | Lettermark carrying domain meaning | A stylized **"D"** designed (by agency Ramotion) to simultaneously read as an audio waveform track, lines of text, and a loading/preloader animation — one glyph doing triple duty for an audio/text tool. | Single glyph, favicon-safe by construction. | [Ramotion, "Branding, Logo, Web Design for Descript"](https://www.ramotion.com/descript-brand-identity-and-web-design/) |
| **CapCut** | Combination mark | A stylized camera/scissors silhouette + bold sans-serif wordmark, introduced 2020 (ByteDance's global rebrand of Viamaker), refined in 2022 — contour thickened and the emblem flattened specifically to hold up better at small sizes; wordmark bars made bolder in the same pass. | The 2022 revision was explicitly a legibility-at-small-size pass on an already-shipped mark. | [DesignYourWay, "The CapCut Logo History"](https://www.designyourway.net/blog/capcut-logo/), [1000logos.net, "CapCut Logo"](https://1000logos.net/capcut-logo/) |
| **Scrivener** (Literature & Latte) | Pictorial (cork-board/index-card imagery) | Visually a pictorial mark referencing the app's own cork-board metaphor — but no first-party design-rationale page was found this pass (Literature & Latte's own site/forum discuss the corkboard FEATURE at length, not the icon's design story). **Honest gap**, not filled by assumption. | Not independently confirmed this pass. | Searched; no first-party source found. |
| **Ulysses** | Abstract (stylized flag/ribbon shape) | Visually an abstract ribbon/flag mark; Ulysses' own press kit exists but no first-party rationale page surfaced this pass. **Honest gap**, not filled by assumption. | Not independently confirmed this pass. | Searched; no first-party source found. |

**Verdict, synthesized across the genre survey:** of seven genre peers with confirmed
identities, **zero use a literal writing tool cliche** — no quill, no fountain pen, no
pencil, no typewriter. Five of seven (iA Writer, Notion, Figma, Descript, and
arguably Obsidian) lean on an abstract or lettermark-carrying-domain-meaning form
rather than a pictorial illustration; only CapCut (a mass-consumer, non-writing tool)
uses a literal object (camera). This is an actual, citable pattern from this pass's
own survey, not an external claim: **professional writing/creator tools in this genre
avoid the "pen" cliché and favor abstract marks or letterforms that carry a second
layer of domain meaning** (Notion's N-on-cube, Descript's D-as-waveform, iA's
caret-as-cursor). A literal writing implement pictogram for Katib would be the one
genre-common choice this survey found nobody in the peer set actually shipping.

## 2. The bilingual question — Arabic-rooted brand marks

**Verdict: CONFIRMED, a rich and established practice, with real range from
geometric/modern to ornate/traditional.**

**Al Jazeera** — the clearest MENA precedent for an Arabic-calligraphy-as-symbol
mark. The logo is custom calligraphy (not a stock typeface) inspired by the
**Thuluth** script, rendered in the more ornate **Diwani** style, shaped so the word
"al-Jazeera" reads as a flame/water-droplet silhouette — designed by Egyptian artist
Hamdy Al-Sharif. The Arabic-only calligraphy was a deliberate identity statement:
asserting the network as an Arab perspective, not a translated Western one. Sources:
[logotyp.us, "Al Jazeera Logo"](https://logotyp.us/logo/al-jazeera/),
[fightboredom.net, "Arabic in Graphic Design: Al Jazeera's Cartouche"](http://www.fightboredom.net/2008/02/arabic-in-graphic-design-al-jazeeras.html).
**Caution for a small mark:** this is a broadcast/print-scale mark (used on channel
bugs, buildings, print) with fine calligraphic detail — no evidence found this pass
that it is also relied on as a 16px favicon; the ornate Diwani detail is exactly the
kind of "fine strokes disappear at small size" risk the favicon-design sources below
warn about.

**Careem** — does NOT use an Arabic-calligraphic symbol. Careem's brand is a
**wordmark** (green, lowercase, with an upturned "wink" in the letterforms), and for
its most recent refresh the company commissioned **a bespoke English AND Arabic
typeface pairing** — i.e., matched Latin and Arabic wordmark treatments as two
expressions of one type system, not one fused hybrid glyph. Source: [blog.careem.com,
"Say hello to the new Careem!"](https://blog.careem.com/posts/say-hello-to-the-new-careem-%F0%9F%92%9A),
[Arab News, "Careem unveils new brand identity"](https://www.arabnews.com/node/986706/corporate-news).
This is a real, citable example of the "**bilingual lockup, not fused mark**" pattern:
two script-specific wordmarks under one brand system, deployed contextually.

**Anghami** — sidesteps the script question entirely: the current identity is an
**abstract mark** (four colored lines representing "the traveling voice"), designed by
London agency BigSmall with Anghami's in-house team — script-neutral by design.
Source: [Campaign Middle East, "Anghami unveils new brand identity"](https://campaignme.com/anghami-unveils-new-brand-identity/).

**Which calligraphic styles read modern vs traditional, and how they scale down**
(cross-referenced across multiple design-service pages, consistent verdict):
**Kufic** is the oldest, most angular and geometric Arabic script style — sources
describe it as "ideal for logos requiring a compact and impactful look... performs
best across size ranges," i.e., the calligraphic style that survives reduction best,
closer in spirit to a modern geometric wordmark than to ornamental calligraphy.
**Naskh** is the everyday-legible book hand — clean, readable, moderate ornamentation.
**Thuluth** is more elaborate, historically used for monumental/formal inscriptions.
**Diwani** is the most ornate — complex curves and flourishes, originally the Ottoman
royal chancery script, associated with luxury/artisanal branding. Sources:
[Kreafolk, "30 Best Arabic Logo Design Ideas"](https://kreafolk.com/blogs/inspirations/arabic-logo-design-ideas),
[The Arabic Name Generator, "Arabic Calligraphy Logo Design"](https://thearabicnamegenerator.com/arabic-calligraphy-logo-design/).
**For a studio needing a small, professional, non-ornamental mark: Kufic-family
geometric treatment is the size-safe, register-safe end of the calligraphic range;
Diwani/Thuluth-style ornamentation is the opposite end — closer to the "luxury/heritage"
register than the "serious SaaS tool" register this studio's own visual-register rule
requires** (see `owner-serious-premium-register` in memory / ADR 0085 addendum: no
cartoon, no kitsch, MENA-credible professional register).

**The linguistic asset, confirmed:** Katib (كاتب) derives from the Arabic
triconsonantal root **ك-ت-ب (k-t-b)** — "to write." The same root produces
**kataba** (to write), **kitab** (book/script), **maktaba** (library), and **katib**
itself (writer/scribe) — it is, literally, the writing root of the language, not a
coincidence or a stretch. Sources: [Wiktionary, "Appendix:Arabic roots/ك ت ب"](https://en.wiktionary.org/wiki/Appendix:Arabic_roots/%D9%83_%D8%AA_%D8%A8),
[Wikipedia, "K-T-B"](https://en.wikipedia.org/wiki/K-T-B), [The National, "'Kitab': the
Arabic word for book has a lyrical history"](https://www.thenationalnews.com/weekend/2022/12/16/kitab-the-arabic-word-for-book-has-a-lyrical-history/).
This root is a genuine linguistic asset a monolingual competitor cannot borrow — but
it is also, by the same fact, present in several PLAUSIBLE rename candidates (Kitab,
Maktab, Kutub...), which matters for the rename-survival question in the concept
document.

## 3. What an identity system covers, per established practice

**Verdict: CONFIRMED**, consistent structure across multiple brand-guideline
methodology sources. A real brand-guideline document covers: **(a)** the primary mark
plus approved variants (icon-only, wordmark-only, horizontal/stacked lockups);
**(b)** **clear space** — an exclusion zone around the mark, commonly specified as a
multiple of a unit taken from the mark itself (e.g., "clear space equal to the
logomark's own height on all sides"), so nothing crowds it; **(c)** **minimum size**
rules, stated in both digital pixels and print inches/mm, below which the mark is not
used; **(d)** **monochrome and reversed (light-on-dark) variants**, plus rules for
which backgrounds are approved and which are not; **(e)** **color** — the palette and
its usage rules; **(f)** **typography** — the brand typeface(s), separate from (but
often overlapping) any product UI typeface. Sources: [Vistaprint, "Logo usage
guidelines"](https://www.vistaprint.com/hub/logo-usage-guidelines), [Frontify, "Logo
usage guidelines: How to create them"](https://www.frontify.com/en/guide/logo-usage-guidelines),
[Digital Polo, "Brand Guidelines: What They Are"](https://www.digitalpolo.com/brand-guidelines-guide/).
Two first-party, real-company examples confirm the shape: **GitHub's own brand page**
documents the Invertocat mark, when the lockup (mark+wordmark) is used vs the
standalone mark, and an explicit color restriction (below); **Linear's own brand
page** documents the wordmark/logomark/chip hierarchy (§1 above) plus explicit
clear-space language ("give Linear assets room to breathe... not cramped").

**Does the identity reuse the product's own color palette, or is app-palette ≠
brand-palette a real distinction? Verdict: MIXED, both practices are real.**
- **GitHub restricts, rather than reuses:** GitHub's own brand page states plainly,
  "The Invertocat and our wordmark should only appear in white, black, or in few cases
  grey or green" — GitHub's actual PRODUCT UI runs on a blue accent
  (`#0969DA`-family) for links/buttons, but the BRAND MARK deliberately never uses it.
  This is a first-party, explicit example of brand-palette ≠ product-palette,
  restricting the mark to fewer, higher-contrast values than the app uses. Source:
  [brand.github.com/foundations/logo](https://brand.github.com/foundations/logo).
- **Slack aligns:** Slack's brand primary is **Aubergine #4A154B**, and the
  product's own sidebar/chrome has historically used the same aubergine family — brand
  and product color are the same family here, not split. Source: [Slack Brand
  Guidelines PDF](https://a.slack-edge.com/4d5bb/marketing/img/media-kit/slack_brand_guidelines_september2020.pdf),
  third-party colour breakdown cross-checked via [coloracci.ai, "Slack Brand
  Colors"](https://coloracci.ai/blog/slack-brand-colors-analysis).
- **Verdict for this studio:** both are legitimate, established choices — there is no
  single universal rule. **What IS consistent across both real examples:** whichever
  choice is made, the identity's palette is documented as a SMALL, deliberate subset
  (GitHub: 3-4 values; Slack: one primary + four accent hues), never the full UI
  system. The Warraq token file (`packages/ui/src/tokens/warraq.css`) carries ~60
  tokens for UI states (surfaces, ink levels, six status colors, six chart hues,
  seven mark-highlight hues, three themes) — that is a UI system, not a brand
  palette, by the shape of every real example checked. A brand palette pulled from
  Warraq would be a curated handful (paper `#F6F3EC`, ink `#1C1B1A`, nile accent
  `#0E5F63` are the obvious three, already load-bearing throughout the app), not the
  token file wholesale.

**Typography:** no external precedent was searched for "does the brand typeface match
the product's display typeface" specifically (out of the discovery scope — this is a
smaller, later decision, not a landscape question); noted here only as an open detail
for the concept document to flag, not resolved by this pass. The app already ships
Fraunces 600 as its display face (per OPEN-QUESTIONS §A14) and IBM Plex
Sans/Sans Arabic as its UI face (`warraq.css`) — both are real, licensed, already-
vetted choices (see `research/font-license-compliance.md`) a brand identity could
reuse without new licensing work.

## 4. The surface inventory — real, cited specs

**Verdict: CONFIRMED**, each spec below traced to a named source, cross-checked
against the studio's own current shipped files where relevant.

- **PWA app icons (`apps/studio/public/`, defined in `apps/studio/src/app/webManifest.ts`):**
  currently `icon-192.png` (192×192, purpose `any`), `icon-512.png` (512×512, purpose
  `any`), `icon-maskable-512.png` (512×512, purpose `maskable`), `apple-touch-icon.png`
  (180×180, no OS-applied mask — confirmed by `sips` against the actual files in the
  repo, 2026-08-27). **Maskable icon safe zone, from the spec's own home page:** "the
  important parts of your icon... must be within a circular area in the center of the
  icon with a radius equal to 40% of the icon width," and "the outer 10% edge might be
  cropped on some platforms." Source: [web.dev, "Adaptive icon support in PWAs with
  maskable icons"](https://web.dev/articles/maskable-icon). ADR 0113's own comment
  (confirmed in-repo) already used this exact ratio when generating the current
  placeholder (glyph at ~58-62% of frame height, leaving safe-zone margin).
- **Favicon:** Google's own requirement is minimal — "a square (1:1 aspect ratio)
  that's at least 8×8px," but Google "recommends using a favicon that's larger than
  48×48px so it looks good on various surfaces," and the icon "must be visually
  representative of your website's brand" with a stable URL. Source: [Google Search
  Central, "Define Website Favicon for Search Results"](https://developers.google.com/search/docs/appearance/favicon-in-search).
  Separately, the CRAFT convention (not a platform rule) across multiple favicon-design
  guides is consistent: **design for legibility at the smallest real display size,
  16×16px** (the still-common browser-tab size) — "fine text, thin strokes, and
  complex gradients disappear at this scale... a bold silhouette," "a single bold
  initial in a strong brand color often outperforms any attempt to miniaturize a
  complex full mark." Source: [favicon.io, "Favicon Size Guide"](https://favicon.io/tutorials/favicon-sizes/),
  cross-checked against [OpenGraph Check, "Best Favicon Size for Browser Tabs"](https://opengraph-check.com/en/blog/favicon-size-browser-tab).
- **GitHub org/repo avatar:** square PNG, GitHub's own recommendation (via
  third-party guides, no first-party pixel spec found on GitHub's docs pages this
  pass) is **512×512** (safely above their stated minimum, ~500×500), under 1MB.
  GitHub **displays org avatars with rounded corners** in the UI — the mark should sit
  centered with margin so corners aren't clipped by the rounding. Source:
  [Autocropper, "GitHub Organization & Repo Icon"](https://www.autocropper.org/blog/github-org-repo-icon),
  cross-checked against [GitHub community discussion #49651](https://github.com/orgs/community/discussions/49651)
  confirming square-only (no circle requirement).
- **GitHub repo social-preview image:** GitHub has an official, first-party feature
  for this (repo Settings → Social preview) — noted here as a real, separate surface
  from the org avatar; exact pixel spec not fetched this pass (out of the tightest
  scope; GitHub's own docs page exists: [Customizing your repository's social media
  preview](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/customizing-your-repositorys-social-media-preview)).
- **LinkedIn company page logo:** recommended **400×400px** (minimum 268×268px),
  square upload. Source: cross-checked third-party guides, e.g. [LinkedIn Image Size
  Guide 2026](https://www.linkedin.com/pulse/linkedin-image-size-guide-2026-jan-van-musscher-wslwe) —
  **honest gap: no first-party LinkedIn help-center page was fetched this pass**;
  the number is consistent across several independent aggregators but not verified
  against linkedin.com's own docs directly.
- **LinkedIn company cover/banner image:** **4200×700px** upload, renders around
  1128×191px on the page — same sourcing caveat as above.
- **YouTube channel icon (profile picture):** **800×800px** recommended upload,
  square (1:1), and **YouTube displays it as a circle everywhere on the platform** —
  channel page, search results, comments, watch pages. Sources consistent across
  multiple aggregators (e.g. [Snappa, "The Perfect YouTube Profile Picture
  Size"](https://snappa.com/blog/youtube-profile-picture-size/)); **Google's own
  current help page for this specific number was not successfully fetched this pass**
  (the direct support.google.com URL tried returned 404) — flagged honestly, not
  papered over.
- **YouTube channel banner ("channel art"):** **2560×1440px** recommended upload; the
  **safe area for text/logo is 1546×423px, centered**, guaranteed visible on every
  device including mobile (mobile shows only that central strip; desktop shows a
  wider 2560×423 strip; TV shows the full image). Same sourcing caveat — consistent
  third-party consensus, first-party Google page not directly confirmed this pass.
- **X (Twitter) profile picture:** **400×400px** recommended upload (200×200
  minimum), 1:1, **circular crop**, JPG/PNG/GIF, max 2MB. Displays as small as 48×48px
  in-feed. Source: cross-checked third-party guides (X's own current help-center page
  not directly fetched this pass).
- **OG/social-share image (used by Facebook, LinkedIn link previews, Slack, Discord,
  iMessage):** **1200×630px** (1.91:1) is the de facto standard — not an official
  Open Graph protocol number, but Facebook's own original recommendation when OG
  launched, now the universal default; keep essential content (headline, any faces)
  inside a center-safe ~1080×600 zone. Facebook's stated minimum is 600×315; below
  200×200 is rejected outright. Source: cross-checked multiple current guides, e.g.
  [MyOG.social, "OG Image Size Guide"](https://myog.social/articles/og-image-size-guide).
- **A future landing page:** no platform spec applies (it's the studio's own
  property) — the relevant constraint is the identity system's own rules (clear
  space, minimum size, palette), not an external platform's crop.

## Found along the way

- **The reduction-hierarchy pattern is real and citable, not invented for this
  entry.** Linear's own brand page states it in so many words (wordmark preferred →
  logomark for tight spaces → chip icon for social/company contexts); Notion's
  cube+N and Careem's full-wordmark→"wink"-only reduction are the same pattern
  observed rather than stated. This directly answers the tension between "a rich
  bilingual concept" and "must read at 16px": real brands don't force one mark to do
  every job — they document a hierarchy and let each surface use the right rung of
  it. This is the single most load-bearing finding for the concept document.
- **No genre peer in this survey uses a literal pen/quill/typewriter pictogram** —
  see §1's synthesis paragraph. This is an actual pattern this pass's own survey
  surfaced, not a pre-loaded assumption; it directly warns against the most obvious
  "generic writing app" instinct.
- **CapCut's 2022 revision was explicitly a small-size legibility pass on an
  already-shipped mark** — real precedent that a shipped mark can be revised
  specifically for scale-down performance without a full rebrand; relevant if Katib's
  eventual mark needs a similar tightening pass after real-world use.
- **iA Writer's own stated design philosophy** — "It's easier to add a lot of glitz,
  shadows and blurs than taking them away" — is a direct, citable articulation of the
  same restraint this studio's own working rules already require (no fake ornament,
  serious/premium register); worth keeping as a design-brief quote regardless of
  which mark-type direction is chosen.
- **The three-way split in real Arabic/bilingual practice** (Al Jazeera:
  calligraphy-as-symbol; Careem: matched dual-script wordmarks, not fused; Anghami:
  script-neutral abstract mark) means there is no single "correct" bilingual answer in
  the industry — all three are live, successful, real-company patterns. The concept
  document should present this range rather than assume calligraphy is the only
  "authentically bilingual" choice.
- **Honest research gaps, named rather than papered over:** no first-party design-
  rationale source for Scrivener's or Ulysses' icons (genre-relevant but unconfirmed);
  no first-party AIGA/Pentagram mark-selection methodology page; several social-
  platform specs (LinkedIn, X, YouTube's own help pages) were cross-checked against
  multiple third-party aggregators but not confirmed against the platforms' own
  current docs pages directly (two direct fetch attempts 404'd or returned generic
  content). None of these gaps block the concept document — they are flagged so a
  later pass knows exactly what to re-verify before committing to final artwork
  specs, not so they get treated as settled.

Checked 2026-08-27.

---

_Correction, 2026-08-28 (found while researching
[`color-palettes-for-professional-creative-tools.md`](color-palettes-for-professional-creative-tools.md))._
**§3's own "obvious three" brand colours are stale on one value.** It names "nile accent
`#0E5F63`" as one of the three — that is the VENDORED Warraq default in
`packages/ui/src/tokens/warraq.css`, not what the app actually renders. `packages/ui/src/
base.css:15-27` overrides it to **terracotta** (`#a23b24` Paper theme / `#E08A72` Ink theme),
a dated owner decision from 2026-08-12 ("shifted to the finished-feel mockup's warm
terracotta... to sit with the literary-serif reading face") — predating this entry's own
2026-08-27 check date, so the stale value is a real miss, not a later regression. The other
two colours named alongside it (paper `#F6F3EC`, ink `#1C1B1A`) are still correct as read
directly from the same files. Anyone reusing §3's palette for a brand mark should use the
terracotta values, not the teal.
