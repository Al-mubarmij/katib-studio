---
name: katib-taste-frontend
description: Katib Studio's own taste layer, sitting ON TOP of tasteskill.dev's anti-slop rules. Governs the PUBLIC web surfaces — the marketing site, the portfolio, OG/share images, social frames. It overrides tasteskill's generic defaults wherever they conflict with the studio's serious/premium, bilingual-equal, real-interfaces-only, honest identity. NOT for the app (the app's own executable guards are stricter and more specific).
---

# Katib taste — the layer over tasteskill.dev

_Workstream C companion to [04-BRAND.md](04-BRAND.md). Governed by the [equality standard](02-LANGUAGE-EQUALITY-STANDARD.md). Draft, 2026-08-29._

**What this is.** tasteskill.dev (`design-taste-frontend`) is a strong, opinionated *generic* anti-slop frontend skill. It has good craft instincts and a genuinely useful hard-rules checklist — but it is Latin-only, leans modern-startup, and knows nothing about Katib. This file is the studio's own taste made portable: the **creative-side analogue of `precedents.test.ts` / `vocabulary.test.ts`** — the guard the code already has, given to the public surfaces the code can't test.

**How to run it.** Load a tasteskill *variant* for the generic frontend craft, then load THIS. Where they disagree, **this wins.**
- Prefer tasteskill's **`minimalist-ui`** (editorial, restrained palette, Notion/Linear) or **`high-end-visual-design`** (calm, expensive, whitespace, premium fonts) as the base — NOT the loud default `design-taste-frontend`, whose baseline dials (8/6/4) and instincts are aimed away from us.

**Scope.** The public web only — the marketing site (Astro, per [03](03-WEB-AND-DEPLOYMENT.md)), the portfolio, OG/share images, social frames. **Not the app** (ADR-guarded, stricter). Voice/words are owned by [04-BRAND §5](04-BRAND.md) and [05-COPY-DECK.md](05-COPY-DECK.md); this governs FORM.

---

## 0. The dials, set for Katib

tasteskill's baseline is `VARIANCE 8 / MOTION 6 / DENSITY 4`. Katib is an editorial, serious/premium studio for a MENA professional audience. Set:

- **VARIANCE 5–6** — editorial confidence, not agency chaos.
- **MOTION 2–3** — restraint. Motion earns its place; the app itself ships almost none. Its default 6 (and GSAP "hijacks") is louder than we are.
- **DENSITY 2–3** — generous space, typographic confidence.

This is tasteskill's own "minimalist / editorial / trust-first" corner — which is why its `minimalist-ui` / `high-end-visual-design` variants are the right base.

## 1. Where tasteskill AGREES — adopt wholesale

Keep all of this; it's pure craft and it's good:

- **Read the brief first; declare a one-line design read** before generating (§0). Do not default to an aesthetic.
- **Anti-default discipline** — no AI-purple gradients, no Inter-by-default, no generic glassmorphism-on-everything (§0.D, §4.2 "Lila rule").
- **Neutral base + exactly ONE restrained accent (<80% saturation), locked across the whole page** (§4.2 colour-consistency lock). This is our register already.
- **The layout hard rules** (§4.5–§4.7), all of them: hero fits the initial viewport; nav on one line; **eyebrow restraint** (max 1 per 3 sections); **no duplicate-CTA-intent**; zigzag-alternation cap; split-header ban; shape-consistency lock; real loading/empty/error states; **WCAG-AA button & form contrast checks.** These are exactly the kind of executable-feeling checks the studio believes in.
- **No emoji as default** (§3.D) — already our rule.
- **No fake-screenshot divs, no hand-rolled SVG "product" images** (§4.8) — aligned with "static frames, nothing fake."

## 2. Where tasteskill CONFLICTS — Katib wins

1. **Serif is the identity, not a tell.** §4.1 "very discourages" serif and specifically bans `Fraunces`/`Instrument_Serif`. But it names the exact exception that applies to us permanently: *"genuinely editorial / publication / manuscript / heritage."* A writing studio is precisely that. **The display face is a serif** — Newsreader (shipped in-product) + the Arabic editorial face (D6). Do NOT substitute a sans display. This is the one place its default is simply wrong for us.
2. **No stock or generated photography. The real product IS the image.** §4.8 reaches for `picsum`/`generate_image` and insists "even minimalist sites need images." Ours is the opposite rule: hero images are **real product screenshots and the hand-off packet open on a phone** — the thing no competitor can screenshot ([04-BRAND §6](04-BRAND.md)). No stock, no illustration, no invented visual. "Real interfaces only" beats "even minimalist sites need images."
3. **Arabic and English are structurally equal — the law tasteskill is blind to.** It is entirely Latin/LTR: every font it names (Geist, Satoshi, Cabinet Grotesk…) is Latin; it never mentions RTL, bidi, logical CSS, per-script sizing, or bilingual OG. Our #1 law ([02](02-LANGUAGE-EQUALITY-STANDARD.md)): both scripts, logical CSS properties (never `left`/`right`), the Arabic face drawn with equal craft, Arabic screenshots shown at **equal size and frequency**. Treat tasteskill's font pool as Latin-half inspiration only; the Arabic half comes from [04-BRAND §4](04-BRAND.md).
4. **Serious/premium restraint, MENA-credible.** Low motion; no hype words (revolutionary, AI-powered, seamless, 10x, unleash…); honest labels not superlatives; uncertainty stated as such. For this audience that register is credibility, not taste-preference (standing owner rule).
5. **Inherit the product identity — never fork it.** The palette comes from the product (register row 65, currently reopened) and the faces are the product's own. Do NOT lock a marketing palette or pick marketing fonts while the product's are in flight — that fragmentation is the exact thing the records system exists to prevent.
6. **Every claim maps to a shipped, tested feature** (the claim ledger). **One word, one thing** — the app's vocabulary discipline extends to every page.
7. **Stack: Astro, not Next/Motion.** The 360 chose Astro ([03](03-WEB-AND-DEPLOYMENT.md)). Take tasteskill's *principles* (layout, type scale, colour, hierarchy, the pre-flight checklist); ignore its React/RSC/Motion/shadcn *code* — it does not apply. Its icon-library rules (§3.C) are fine for the site; the app keeps its own icon system.

## 3. One validation worth keeping

tasteskill independently bans the exact **warm cream + espresso** palette (backgrounds `#f5f1ea`/`#faf7f1`…, text `#1a1814`…) as "the most-recurring AI-tell." That is almost exactly the original Warraq light palette (`#F6F3EC` paper, `#1C1B1A` ink) the owner rejected three times as "pale/dull." Two independent signals agreeing that the warm-paper look reads generic — a useful outside check for the row-65 colour pass: whatever lands should clear that bar, not return to it.

## 4. Pre-flight — the Katib additions to tasteskill's §14

Before ANY public surface ships, every box honestly true (on top of tasteskill's own §14 hard checks):

- [ ] Display type is the **serif identity** (not substituted to a sans).
- [ ] Every image is a **real product screenshot or the real packet** — zero stock / generated / illustrated / fake-screenshot.
- [ ] **Arabic present and structurally equal** — its own `/ar/` URL, logical CSS, per-script type, equal size/frequency — OR the page is on the staged English-first path with the `/en/` structure and the `/ar/` slot ready (no bare root, hreflang/x-default wired).
- [ ] **No banned hype word** anywhere on the surface.
- [ ] **Every claim maps to a shipped, tested feature** (checked against the claim ledger).
- [ ] Palette **and** faces are **inherited from the product**, not invented for marketing.
- [ ] tasteskill's own §14 passes (hero fits, nav one line, contrast AA, eyebrow count ≤ ceil(sections/3), no duplicate-CTA-intent, shape-consistency, etc.).

---

_Draft in the studio's sense: real, complete, yours to rewrite. This layer is not build authority for the repo (ADR 0006 stands); when the site build adopts it, its operative parts land the house way — a corpus entry, the site repo's own skill file — in the same commit as the work._
