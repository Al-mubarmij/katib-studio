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
