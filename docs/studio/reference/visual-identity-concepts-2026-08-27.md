# Visual identity concepts — Katib Studio (2026-08-27)

_Banner, 2026-09-11 (ADR 0221): concepts, not artwork and not a decision. It is NOT on the owner queue: `../open-questions/A-waiting-on-the-owner.md` carries no row for it, and A14, the row it belonged to, is archived. ADR 0221 §4 leaves it to the owner to queue it or close it._

**The owner's ask, verbatim:** "get us the concept of the icon or logo of katib
studio, should it be like only have the letters ktb or should it be like a logo
design symbol or drawing or something, and in general think of the visual identity of
this studio end to end... it should cover everything, in the app and outside because
this studio will be there in github and google and linkedin and youtube and all
social media, and it needs a visual identity."

**What this document is, and is not.** This is a research pass: it lays out the
landscape of real practice, the exact specs every surface will demand, and honest
concept DIRECTIONS with their trade-offs. **It does not produce finished artwork.**
Choosing a direction and then actually drawing/rendering the mark is a design act
that follows this document — a human (designer or a dedicated design pass) executes
it. Treating a research pass's sketch-level description as a finished mark would be
exactly the kind of invented-UI mistake the studio's own working rules exist to
prevent. The owner decides the direction; this document's job is to make that
decision informed, not to make it.

**Full landscape evidence lives in the corpus entry:**
`docs/studio/research/visual-identity-and-brand-marks.md` — sources, dates, quotes.
This document synthesizes it into decisions to weigh.

**The naming question runs underneath everything here.** OPEN-QUESTIONS §A15 already
flags that "Katib كاتب" collides with an existing product on the Mac App Store, and a
trademark check / possible rename is a separate, still-open, owner-only decision. Every
direction below states plainly whether it survives a rename or not. **If a rename is
likely, that decision should probably come BEFORE final artwork is commissioned** —
committing real design budget to a name-literal mark (a "K" initial, a calligraphic
كاتب) ahead of the name settling is the risk this section exists to name.

---

## 1. The landscape, briefly (see the corpus entry for full evidence)

**Mark types are a settled taxonomy:** wordmark, lettermark/monogram, pictorial mark,
abstract mark, mascot, combination mark, emblem. The genre this studio competes in —
writing and creator tools (iA Writer, Notion, Obsidian, Figma, Linear, Descript,
CapCut) — splits mostly toward **abstract marks and letterforms that carry a second
layer of domain meaning** (Notion's N-on-cube, Descript's D-as-waveform, iA's
caret-as-cursor, Obsidian's faceted stone). **Not one of the seven genre peers
surveyed uses a literal pen/quill/typewriter pictogram** — the most obvious "writing
app" instinct is the one instinct nobody in the peer set actually shipped.

**Real brands don't force one mark to do every job.** Linear's own brand page states
a hierarchy outright: full wordmark where space allows → standalone logomark for
tight layouts → a rounded "chip" icon for social contexts. Notion's cube+N and
Careem's wordmark-reducing-to-just-the-"wink" are the same pattern in practice. This
matters directly for Katib: a rich, bilingual CONCEPT and a legible 16px favicon are
not in conflict if the identity is built as a hierarchy from the start, not as one
mark asked to do everything.

**Bilingual/Arabic practice has three live, successful patterns**, not one "correct"
answer:
1. **Calligraphy-as-symbol** (Al Jazeera) — the Arabic word itself, stylized, IS the
   mark. Powerful and authentic, but Al Jazeera's mark is calibrated for
   broadcast/print scale with real calligraphic detail — no evidence it also serves
   as a 16px favicon, and the more ornate calligraphic styles (Diwani, Thuluth) are
   explicitly the ones that read as luxury/heritage rather than "serious software,"
   and are the hardest to keep legible small.
2. **Matched dual-script wordmarks, not fused** (Careem) — a bespoke Latin AND
   Arabic typeface pairing, deployed contextually, under one brand system.
3. **Script-neutral abstract mark** (Anghami) — sidesteps the script question
   entirely with a symbol that owes nothing to either alphabet.

**Katib's real linguistic asset:** كاتب comes from the root **ك-ت-ب (k-t-b)** — "to
write" — the same root behind kitab (book), maktaba (library), kataba (to write). No
monolingual competitor in the genre survey has anything like this. It is a genuine
differentiator, not a stretch.

**Brand palette is typically a curated SUBSET of the product's UI palette, not the
whole system** — confirmed two ways: GitHub's own brand page restricts its mark to
"white, black, or in few cases grey or green," deliberately NOT the blue the product
UI actually runs on; Slack's brand aubergine, by contrast, matches its product chrome
closely. Both are legitimate; what's consistent is that the identity's stated palette
is always a small handful of values, never a full token system. The Warraq file
(`packages/ui/src/tokens/warraq.css`) has ~60 tokens for UI states — a brand palette
pulled from it should be a curated 2-4 values (paper `#F6F3EC`, ink `#1C1B1A`, nile
`#0E5F63` are the obvious candidates, already load-bearing in the app), not the file
wholesale.

---

## 2. The surface inventory — what has to actually work

Every surface below is a real, differently-shaped constraint the mark must survive.
Full citations are in the corpus entry; this is the practical checklist.

| Surface | Spec | Shape/crop | Note |
|---|---|---|---|
| **PWA app icon, `any`** (`icon-192.png`, `icon-512.png`) | 192×192, 512×512 | Square, no OS mask | Currently shipped — the placeholder "K" |
| **PWA maskable icon** (`icon-maskable-512.png`) | 512×512 | Platform-dependent mask (circle, squircle, rounded square...) | Content must sit inside a **circular safe zone at 40% of the icon's width, centered**; outer 10% may be cropped |
| **Apple touch icon** (`apple-touch-icon.png`) | 180×180 | Square, iOS applies its own rounding | No OS mask cropping to plan around beyond iOS's own corner radius |
| **Favicon (browser tab)** | No hard platform minimum (Google: ≥8×8px valid, recommends >48×48px for search) | Square | **Craft convention: design for real legibility at 16×16px** — a bold single glyph/silhouette, no fine strokes or gradients |
| **Google search-result favicon** | Same file as above | Square | Must be "visually representative of your brand"; stable URL |
| **GitHub org/repo avatar** | 512×512 recommended (500×500 min) | Square upload; **GitHub renders it with rounded corners** | Keep the mark centered with margin — corners get clipped by the UI's own rounding |
| **GitHub repo social-preview image** | Own dedicated GitHub feature (repo Settings) | — | Separate surface from the avatar; spec not pinned this pass |
| **LinkedIn company page logo** | 400×400 recommended (268×268 min) | Square | Third-party-sourced, not confirmed against LinkedIn's own docs this pass |
| **LinkedIn company banner** | 4200×700 upload (renders ~1128×191) | Wide banner | Same sourcing caveat |
| **YouTube channel icon** | 800×800 recommended | Square upload — **rendered as a circle everywhere on the platform** | Circle-crop, same discipline as a favicon: keep the mark centered, nothing near the edges |
| **YouTube channel banner ("channel art")** | 2560×1440 upload | Wide banner; **safe area 1546×423px, centered** | Mobile shows ONLY the safe-area strip; desktop shows a wider strip; TV shows the full image |
| **X (Twitter) profile picture** | 400×400 upload (200×200 min) | Square upload, **circular crop** | Displays as small as 48×48px in-feed |
| **OG/social-share image** | 1200×630 (1.91:1) | Rectangle | De facto universal standard for Facebook/LinkedIn/Slack/Discord/iMessage link previews; keep content inside a center ~1080×600 safe zone |
| **A future landing page** | No external spec | — | Governed by the identity's own clear-space/minimum-size rules, not a platform crop |

**The two disciplines every surface reduces to:** (1) a **circle-safe center** (PWA
maskable, YouTube icon, X avatar all crop toward a centered circle/near-circle) and
(2) **legibility at a genuinely small size** (favicon, GitHub avatar, in-feed social
avatars). Any direction chosen has to survive both, which is exactly why a
reduction hierarchy (§1) rather than one do-everything mark is the realistic shape
for the final system — full guidance in the corpus entry's "reduction-hierarchy"
finding.

---

## 3. Concept directions

Five directions, synthesized from the landscape above. Each states: what practice it
follows, real precedent, how it behaves at small/circle-cropped sizes, whether it
survives a product rename, and its fit with the studio's own serious/premium,
MENA-credible register rule (no cartoon, no kitsch — see ADR 0085 addendum / the
`owner-serious-premium-register` memory).

### Direction A — The existing "K" letterform, matured

Take the shipped placeholder (Fraunces 600 "K", ink on paper) and develop it into a
real lettermark, the way a real identity pass would: refine the letterform's own
proportions and weight for the mark specifically (rather than reusing body-copy
Fraunces as-is), define its reduction sizes, add a proper monochrome/reversed set.

- **Practice followed:** lettermark/monogram — the most conservative, best-understood
  mark type (IBM, HBO, CNN; in-genre: Notion's N-on-cube is the closest cousin).
- **Small/circle behavior:** best-case scenario — it's already a single glyph, the
  category that survives reduction most reliably (see the favicon craft convention
  above: "a single bold initial... often outperforms any attempt to miniaturize a
  complex full mark").
- **Rename survival: NO.** The letter is literally the current name's first letter.
  A rename breaks this direction outright — it would need to restart from the new
  name's own initial.
- **Register fit:** strong. Already serif/Fraunces, already restrained, already
  matches the studio's paper-and-ink material language. Lowest risk of reading as
  invented or cartoonish.
- **Honest note:** this is evolution, not a new concept — it answers "should it be a
  design symbol" with "no, keep refining what's already there." Valid, but it is the
  direction that answers least of the owner's actual question (a symbol, a bilingual
  identity).

### Direction B — The k-t-b root, as a system (RECOMMENDED — see §4 for reasoning)

Build the identity around the **ك-ت-ب / k-t-b** root itself — the writing root, in
both scripts — not as a literal three-letter favicon (illegible at 16px, per the
craft convention above) but as a CONCEPT that governs a reduction hierarchy: the full
expression (three marks/letters, bilingual, used at marketing/landing-page/banner
scale where there's room) reduces at app-icon/favicon/circle-crop scale to a single
strong glyph derived from the same root — most likely a geometric treatment of ك
(kaf) or K, whichever proves more legible small in an actual design pass.

- **Practice followed:** this is closest to a lettermark/monogram at the small end
  (see Direction A's precedent) but is conceptually closer to how Anghami and Al
  Jazeera work — a brand CONCEPT (a root, a metaphor) expressed through a system,
  rather than a single static picture. No exact genre precedent uses a linguistic
  root this way — this is the one place this pass is honest that the SPECIFIC idea
  is novel, not transcribed from a named peer (the discovery rule's own stated
  limit: flag a genuinely novel feature rather than force a check).
- **Small/circle behavior:** handled by design, not by accident — the hierarchy's
  small-size rung IS a single glyph, following Linear's and Notion's own documented
  pattern of not forcing one mark to do every job.
- **Rename survival: PARTIAL, and worth stating precisely.** If a rename lands on
  another word sharing the k-t-b root (Kitab, Maktab, Kutub, or "Katib" spelled
  differently to dodge the trademark collision) — plausible, since the studio's whole
  domain is writing — the ROOT CONCEPT survives even though the specific name
  changed. If the rename goes to an unrelated word, this direction's core idea is
  lost along with Direction A's and C's. This is reasoned, not certain — flagged as
  such.
- **Register fit:** strong, if executed with restraint (geometric, not ornamental —
  see the Kufic-vs-Diwani finding in the corpus entry). The genuinely bilingual,
  linguistically-grounded story also reads as more serious/considered than a generic
  mark, which fits the credibility-with-a-professional-MENA-audience register rule
  well.
- **Honest note:** most work for a designer to get right (a concept, not a
  pre-solved picture) — and the most likely to need the human look-pass (per the
  precedent rule) before it ships, since nothing this specific exists to transcribe
  from.

### Direction C — An Arabic-calligraphic كاتب / ك mark

A mark built directly from Arabic letterforms — either the full word كاتب styled
calligraphically, or a single-letter ك (kaf) treated as a calligraphic monogram.

- **Practice followed:** calligraphy-as-symbol, the Al Jazeera pattern — an
  established, real, and powerful MENA-market practice.
- **Small/circle behavior: the real risk of this direction.** The corpus entry's
  finding on calligraphic styles is directly relevant — Kufic (angular, geometric)
  "performs best across size ranges"; Diwani/Thuluth (the styles usually meant by
  "beautiful Arabic calligraphy") are explicitly the hardest to keep legible small
  and read as ornamental/traditional rather than modern-software. A version of this
  direction that survives a 16px favicon and a YouTube circle-crop would need to be
  Kufic-geometric, not ornate — which is a real constraint on which "calligraphy" is
  actually meant here.
- **Rename survival: PARTIAL, tied to the letter/word, not the concept.** A literal
  ك or كاتب mark is tied to the current name the same way Direction A's "K" is; a
  rename to a totally different Arabic word breaks it. (Slightly more durable than
  Direction A only in that "the practice of Arabic calligraphy" as an approach could
  carry over to a new word, even if this exact glyph can't.)
- **Register fit: real risk either direction.** Done in a modern/geometric register,
  this is a strong, credible, genuinely differentiated mark. Done in an ornamental
  register, it risks reading as heritage/luxury-goods rather than a professional
  writing tool — the same "kitsch" risk the studio's own register rule warns against,
  just from the opposite direction (too traditional rather than too cartoonish).
- **Honest note:** this direction and Direction B are not mutually exclusive — a
  geometric ك could BE the small-size rung of Direction B's hierarchy. They are
  listed separately because Direction C could also stand alone as its own concept
  without the trigram framing.

### Direction D — A domain symbol from pre-production/writing craft

An abstract or pictorial mark drawn from something specific to the studio's own
domain — script structure, the page, pre-production craft — that no genre peer
already owns.

- **Practice followed:** abstract/pictorial mark (Figma, Obsidian both show this is
  a live, credible category for a professional creative tool).
- **Collision check against the genre survey (§1 of the corpus entry) — the
  discovery rule's own requirement:** a literal clapperboard/slate is already the
  studio's OWN internal icon for "shot list" (`research/icon-systems.md`'s
  build-wave grounding, Lucide's `clapperboard` glyph) — reusing it as the BRAND mark
  would collide with the studio's own UI iconography, a real and avoidable mistake.
  A literal pen/quill/nib is the one form this pass's own genre survey found NOBODY
  in the peer set shipping (§1) — not necessarily forbidden, but the evidence leans
  against it as differentiated. No other domain object (a script page, a
  margin-note bracket, an open document) was found already claimed by a genre peer —
  but by the same token, none of them has a real precedent to transcribe from either.
- **Small/circle behavior:** unknown until a specific symbol is chosen and drawn —
  cannot be assessed in the abstract.
- **Rename survival: YES, potentially the most rename-proof of all five**, precisely
  because it isn't tied to the word "Katib" at all — it's tied to the studio's
  domain, which doesn't change even if the product's name does.
  **The honest asterisk: nothing here is grounded in a named precedent, because
  none exists in the genre for this specific idea.** Per the discovery rule's own
  stated limit ("it only helps where a real precedent EXISTS; flag a genuinely
  novel feature rather than force a check"), this direction is flagged as novel
  rather than falsely anchored to a peer that doesn't fit.
- **Register fit:** depends entirely on execution; no more or less risk in principle
  than any abstract mark (Obsidian and Figma both prove the category works), but the
  human look-pass matters most here since there's no shipped precedent to check
  against.

### Direction E — A bilingual lockup (mark + two script-specific wordmarks)

Rather than one fused symbol, adopt Careem's real pattern: a mark (from any of the
above) paired with TWO wordmark treatments — one Latin ("Katib"), one Arabic
(كاتب) — deployed contextually (Arabic-forward for MENA/App Store contexts,
Latin-forward for GitHub/LinkedIn/international contexts, both together for the
landing page and dual-audience contexts).

- **Practice followed:** matched dual-script wordmarks under one system — Careem's
  own documented approach, a real and current precedent, not invented.
- **Small/circle behavior:** the SYMBOL half of the lockup still has to do the
  16px/circle-crop job alone (favicons and social avatars can't show two scripts of
  text) — so Direction E doesn't replace choosing a symbol from A/B/C/D, it's an
  ADDITIONAL layer for the surfaces that have room for a full lockup (landing page,
  banners, the app's own about/splash context if one exists).
- **Rename survival:** inherits whatever the chosen symbol's rename-survival is; the
  Arabic-wordmark half changes with any Arabic rename regardless.
- **Register fit:** strong — visibly, structurally bilingual, which directly serves
  the product's real bilingual audience rather than defaulting to English-primary
  the way most international tools do.
- **Honest note:** this is really a SYSTEM-LEVEL decision (does the identity present
  both scripts as co-equal, contextually) layered on top of a symbol choice, not a
  fifth alternative to A-D. Listed as its own direction because the owner's question
  ("in the app and outside... GitHub and Google and LinkedIn and YouTube") is
  precisely a question about how the identity behaves ACROSS contexts, which is what
  a lockup strategy answers.

---

## 4. Recommendation, and the reasoning chain (owner's decision — not pre-decided)

**Recommended starting point: Direction B (the k-t-b root as a system), executed at
its small-size rung with Direction C's geometric-Kufic discipline, and wrapped in
Direction E's contextual bilingual-lockup strategy for surfaces with room.**

The reasoning, laid out so it can be checked or overturned:

1. **The bilingual root is Katib's one asset no genre peer can copy.** Every mark-type
   choice this pass found precedent for (letterform, abstract, pictorial, combination)
   is already well-covered by the genre survey — a studio distinguishing itself on
   MARK TYPE ALONE has nothing new to say. The k-t-b root is different: it is a real,
   citable linguistic fact (not a stretch — kitab, maktaba, kataba all share it) that
   happens to work as a design concept in exactly the two scripts this product's
   actual users read in. That is the genuinely differentiated angle the owner's
   question was reaching for ("a logo design symbol... in general the visual
   identity").
2. **The small-size problem the root idea creates is real, but it's a solved problem,
   not a blocker** — Linear's and Notion's own documented reduction hierarchies are
   exactly the mechanism: the rich concept lives at marketing/banner scale, a single
   disciplined glyph (geometric, per the Kufic-vs-Diwani finding) carries the
   16px/circle-crop surfaces. This isn't inventing a new mechanism; it's applying an
   established one.
3. **It's the most honestly reasoned about the rename risk, not the most immune to
   it.** Direction D is more rename-proof in principle, but has zero grounded
   precedent — it would be built on taste alone, which is exactly what the
   precedent rule exists to prevent. Direction B is upfront that it's PARTIALLY
   rename-safe (survives a rename to a root-sharing word, likely given the domain;
   doesn't survive an unrelated rename) rather than either overclaiming safety or
   giving up the idea's real advantage.
4. **It fits the register rule without extra risk**, provided the small-size
   execution stays geometric rather than ornamental — the one concrete constraint
   the corpus evidence adds to the design brief.

**This is a recommendation with reasoning, not a decision.** The owner may weigh the
rename question differently, may prefer Direction A's lower-risk conservatism, or may
want Direction D explored specifically because it's rename-proof despite the lack of
precedent. All five directions are real, defensible starting points — this section
exists so the choice is made with the trade-offs visible, not guessed at.

**Sequencing implication, stated plainly:** because Directions A, B, and C all carry
some dependency on the current name, and §A15's trademark question is open and
owner-only, **the cheapest sequencing is to resolve or at least narrow the naming
question before commissioning final artwork** — not because research can't proceed
without it, but because real design hours spent on a name-literal mark ahead of a
rename decision could be spent twice.

---

## 5. What happens next (explicitly out of this document's scope)

This document produces directions, not files. The next steps, in order, are design
acts — not further research:

1. **The owner picks a direction** (or asks for a blend, or rules all five out and
   asks for a sixth).
2. **A designer (or a dedicated design pass) draws the actual mark** — sketches,
   digitization, the reduction-hierarchy sizes, the monochrome/reversed variants, the
   maskable-icon safe-zone version. This is where "artwork" actually happens; nothing
   in this document is that artwork.
3. **The four PNGs in `apps/studio/public/` get replaced** — per ADR 0113's own note,
   this is a contained, mechanical swap once real artwork exists; the manifest points
   at fixed filenames and needs no further code change.
4. **The social-surface assets (favicon, GitHub avatar, LinkedIn logo, YouTube icon
   and banner, X avatar, OG image) get produced from the same source mark**, sized
   per §2's table.
5. **A short brand-guideline note** (clear space, minimum size, the curated palette
   subset, monochrome/reversed rules) gets written down once the mark is real — the
   corpus entry's §3 is the template for what that note should cover.

None of this is committed by this research pass. Per CLAUDE.md's own working rules,
a written plan is followed, not silently expanded — this document is the plan's
input, not an authorization to start drawing.
