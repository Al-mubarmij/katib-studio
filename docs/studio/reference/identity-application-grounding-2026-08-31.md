# Identity application + website consistency — grounding spec (2026-08-31)

_The committed spec for this session's phase (per the "ground a whole phase in one pass"
rule in CLAUDE.md). Owner directive 2026-08-31: the STUDIO APP is the source of truth for
colors and fonts; verify the delivered identity package against it; apply the identity as
one designed unit across the website (and the app's own icon surfaces); restructure the
site against measured convention — the owner judges the current site off in structure,
pages, colors and content alike; fold /product into the home page if the comparables
support it; route the bare `/` straight to `/en` while Arabic is unreleased. Nothing
ships unverified or invented._

## §1 — Verification verdict: the package against the studio (COMPLETE)

Extraction pass 2026-08-31 (subagent, read-only, every claim file:line-cited; the full
report is reproduced in the session record). Verdicts:

**Colors — the package is an exact transcription of the studio at HEAD.**

| Role | Studio (source of truth) | Package | Verdict |
|---|---|---|---|
| Paper (light bg) | `#F6F3EC` — `packages/ui/src/tokens/warraq.css:97` | `#F6F3EC` | MATCH |
| Ink text (light) | `#1C1B1A` — `warraq.css:102` | `#1C1B1A` | MATCH |
| Ink (dark bg) | `#101114` — `warraq.css:239` | `#101114` | MATCH |
| Text (dark) | `#ECEDF0` — `warraq.css:244` | `#ECEDF0` | MATCH |
| Accent on Paper | `#a23b24` — `packages/ui/src/base.css:50` (ADR 0148 add. 3 restoration) | `#A23B24` | MATCH |
| Accent on Ink | `#E08A72` — `base.css:294` | `#E08A72` | MATCH |

Every distinct hex in all 24 master SVGs is one of these four artwork colors
(`#E08A72`, `#A23B24`, `#1C1B1A`, `#F6F3EC`) — no stray values.

**Fonts — the package PRESCRIBES the studio's real system correctly** (IBM Plex Sans
Arabic 400/500/600 UI · Newsreader reading · Noto Naskh Arabic Arabic reading · Fraunces
display-only with the studio's own "when unavailable, use Newsreader" fallback · IBM Plex
Mono), including the wordmark spec `Newsreader 600, title case, -0.022em tracking`, which
is the shipped site treatment. Its font FILES are an incomplete reference set (missing
Plex Sans Arabic 500, Mono 500, no Noto Naskh, static not variable Newsreader) — so the
package is the artwork of record, never a font source; both apps keep their own
generated/vendored font sets.

**The website is the outlier, not the package:** light mode is achromatic-by-derivation
and `--site-accent` = ink (row 65 deferral, `apps/web/src/styles/tokens.css`). The owner's
2026-08-31 directive closes that deferral FOR THE SITE by inheritance: the site adopts the
studio's shipped palette verbatim — no new hue is chosen anywhere (the standing app state
after ADR 0148 addendum 3 IS the choice).

## §2 — Identity-bearing surfaces at HEAD (inventory, COMPLETE)

- `apps/web/public/favicon.svg` + `apple-touch-icon.png` + `icon-192/512.png`: the
  provisional Fraunces-K letterform (ADR 0113 transcription, shared with the app).
- OG cards (`apps/web/scripts/build-og-images.mjs`): text-only, deliberately no mark.
- JSON-LD (`Base.astro`): Organization without `logo`.
- `SiteNav.astro:112`: wordmark as live text, Newsreader 600 / 22px / -0.022em; the
  mark-beside-wordmark pairing was tried and reverted (its Fraunces-vs-Newsreader
  objection is now MOOT — the delivered mark is the kaf+K symbol, not a letterform — but
  the "no measured site pairs them" measurement still stands unless the fourth research
  pass finds otherwise).
- `SiteFooter.astro`: no mark, text ©.
- Root `/`: static language-chooser page (x-default); the deployed Worker already 302s
  everyone to `/en/` while `LIVE_LOCALES` is `['en']`.
- `apps/studio`: manifest icons `icon-192/512.png`, `icon-maskable-512.png`,
  `apple-touch-icon.png` — all the provisional letterform; manifest colors are Warraq
  paper tokens (unchanged by this phase — the identity book governs icon artwork, not the
  manifest's theme/background colors).

## §3 — Measured convention (fourth research pass, 2026-08-31 — COMPLETE)

The durable record is `research/website-marketing-site.md` "Fourth pass — 2026-08-31"
(13 sites checked live). The decision-bearing verdicts:

**(a) IA / the product page.** 12 of 12 single-product comparables tell the COMPLETE
product story on the home page itself; 4 of 12 also keep separate feature pages, but
always as additive depth, never as the only home of the story (Linear's home repeats all
four sub-page sections inline). Nothing in the set backs a product story that lives only
on a second page. **Verdict: /product folds into Home; the home page carries the whole
story.** (The owner suspected exactly this; the measurement confirms it independently.)

**(b) Mark placement.** Header forms across 13: 4 icon+wordmark (Bear, Obsidian,
Descript, iA Writer), 4 text-only, 3 icon-only, 2 unresolved. Obsidian's own brand page
prescribes the icon+text lockup for "most applications"; Linear's brand page defaults to
wordmark-with-space, logomark for tight layouts, icon for social chips. **This wider pass
SUPERSEDES the earlier 6-site "no site pairs them" finding** — pairing is a real, current
convention — and the delivered identity standard itself prescribes the horizontal lockup
where the audience needs the name. **Verdict: the nav takes the EN horizontal lockup form
(symbol + the existing live-text Newsreader-600 wordmark, which IS the delivered wordmark
spec); the footer stays text-only (no measured footer-mark convention was found).**
Favicon/OG artwork per-site could not be confirmed by fetch (tool limitation, recorded
honestly) — those surfaces follow the delivered standard's own §13–14 instead.

**(c) Professional-standard extensions.** About exists 11/13 (footer-tier), Help 13/13.
CTA: Linear's "Open app" primary with download demoted is the closest live precedent to
"Open Studio" (already the site's pattern). Linear is the shortest complete home
(4 narrative sections + changelog/testimonials/stat) — the measured license to keep the
merged Home SHORT rather than stacking both old pages end to end.

**(d) Site-vs-app visual match (the owner's added question).** Every verifiable case
points toward one system across site and app: Linear (Inter + `#08090a` + one accent,
documented one-system) and Apple (SF Pro platform-wide) confirmed; Bear/Obsidian/Things
partial evidence toward alignment; one possible (unconfirmed) divergence at Zed; the
rest unverifiable by fetch. No comparable was found deliberately diverging from its
app's identity. Combined with the owner's direct order, the site mirrors the studio's
exact palette and type — §4 U2.

## §4 — The build plan (units in order; each unit = one gated commit on main)

**U1 — masters land with provenance.** Copy the four symbol masters, the EN/AR wordmarks,
and the app-icon/favicon templates from the delivered package into
`apps/web/src/assets/identity/` (site consumers) and `apps/studio/public/` consumers as
needed, with a provenance README naming the package (release 1.2, delivered by the owner
2026-08-31, verified §1). This spec + the fourth-pass corpus entry + ADR + §A14 closure
land here.

**U2 — the site wears the studio palette.** `tokens.css` light theme becomes the studio's
REAL light values (PRODUCT verbatim, same as dark mode already is); `--site-accent` takes
the studio accent pair (`#A23B24` light / `#E08A72` dark). `derive-grays.mjs` becomes a
verbatim-inheritance check (both themes now PRODUCT; keep the AA floors — accent-as-text
on paper is 5.95:1, on ink 7.24:1, both clear). tokens.css's header prose updated: colour
is no longer deferred for the site; provenance = inheritance.

**U3 — the identity applied as one designed unit (site).** Favicon.svg = the package's
favicon template verbatim (opaque Ink tile, terracotta symbol); apple-touch + icon-192/512
from the package's exports (or sharp-rendered from the same templates); OG cards gain the
symbol per the package's OG template geometry; JSON-LD Organization gains `logo`; nav/footer
treatment per §3(b) verdict — never guessed.

**U4 — the identity applied (app).** `apps/studio` icon set replaced with the package's
app-icon/maskable/apple-touch artwork (opaque Ink field per identity book §13, safe-zone
maskable). Same provenance note. App gate must stay green.

**U5 — structure: the site reads as the standard.** Root `/` → `/en` (static redirect
matching the Worker's existing unconditional 302; the chooser returns when Arabic ships —
recorded as an owner decision in the ADR); /product's fate per §3(a) verdict (merge into
Home if that is the pattern; nav and footer IA follow); section structure/content per
§3(a)+(c), reusing the shipped record-mapped copy — no invented claims, every string
against the AI-signs catalog.

**U6 — verification.** Site gate (15 steps) green per unit; `test:a11y` three engines +
CWV re-run at phase end (per-phase suites, not per-commit); fresh full-page screenshots
for the owner's look-pass. OG/screenshot pipelines re-run where their inputs changed.

## §6 — The site blueprint (written BEFORE any page edit, on the owner's 2026-08-31 order)

**The frame that governs every section (owner, 2026-08-31, restated and confirmed):** the
subject of the site is the STUDIO — a bilingual, multi-format writing studio. The YouTube
video project is the FIRST PROJECT TYPE: on the site it is a worked example that
showcases the studio's model, inside one section that names it as a type — never the
spine, never the headline, never what the studio "is". No internal data leaks; the only
project material shown is the sanitized tutorial sample built for public use. (This is
D2 made structural, third statement; the 10k restructure already built the sections this
way and the merge preserves it.)

**Page set after this phase:** `/` (redirect) → `/en/` Home (the complete story) ·
`/en/handoff/` (the novel page, real browsable sample) · `/en/help/` · footer tier:
about, licenses, privacy, terms · 404. **`/en/product/` is REMOVED** — §3(a): 12/12
comparables carry the whole story on Home; a second page is only ever additive, and ours
was the story's only home, the exact shape nothing in the set backs.

**Home, section by section (sources: the existing owner-ruled sections, re-homed; the
measured shapes from passes 1–4):**

1. **Hero** — unchanged shape (Adobe stacked, owner ruling 10h): headline, lead, Open
   Studio + a secondary link that now scrolls to the stations (was `/product`), then the
   full-workspace capture.
2. **The stations** — the eight-station narrative moves here from /product verbatim
   (Adobe's measured stacked-centered-per-stage mechanism, the triply-precedented
   stage-order principle). Home's old four-frame "How it works" strip is CUT as the
   low-resolution duplicate of the same model (its four facts are stations 2/4/3/7).
   Linear's home doing exactly this — the sub-page sections repeated inline as the home
   narrative — is the measured license (§3(a)).
3. **It ends as a folder** — the packet band with the phone capture, unchanged (distinct
   fact from station 7: the artifact outside the app).
4. **The first project type: YouTube video** — the named-type section from /product,
   verbatim (marks capture + six capabilities). The showcase frame per the owner's rule.
5. **Also in the studio** — the type-independent grid (translations, offline, basis
   cards), from /product.
6. **Your work stays on your device** — ownership facts + access status, unchanged.
7. **Who it is for** — unchanged, and it already closes with the CTA; /product's
   separate "Start a project" close is CUT as a duplicate CTA band.

**Chrome changes:** nav links become Handoff · Help (+ Open Studio CTA; Home = the
lockup); the nav wordmark becomes the EN horizontal lockup — the delivered symbol inline
(fill `var(--site-accent)`, which renders the two approved terracotta colorways
per theme) beside the existing live-text Newsreader-600 wordmark, geometry transcribed
from `brand/identity/masters/lockup/katib-lockup-en-horizontal-accent-paper.svg`
(§3(b) precedent: Bear/Obsidian/Descript/iA pair icon+wordmark; Obsidian's brand page
prescribes the lockup for most applications). Footer's Product column re-homes to the
pages that exist (Home · Handoff · Sample); everything else in the footer stays as the
owner ruled it (10h).

**Root:** `/` becomes an instant redirect to `/en/` (meta refresh 0 + canonical to
`/en/` + a plain link), matching the deployed Worker's existing unconditional 302 while
`LIVE_LOCALES` is `['en']`. The chooser returns with the Arabic release — recorded as an
owner decision in the ADR; the parity gate keeps asserting no content lives at the root.

**Gates that change and why (each with its reasoning in the ADR part that lands it):**
`derive-grays.mjs` → verbatim-inheritance + AA-floor check (both themes now PRODUCT);
the OG page list loses `product`; link-check/parity re-run over the new tree; the
precedents census rows for deleted files go with them.

## §5 — Standing constraints that bind every unit

- The owner's delivered artwork is applied, not patched or "improved" (launcher §3c:
  "see where they should be used and don't patch").
- No mark-plus-wordmark pairing in the nav unless §3(b) measurement supports it.
- Every writer-facing string measured against the AI-writing-signs catalog.
- A value neither the studio, the package, nor a §3 measurement carries is a STOP.
- Owner-gated leftovers stay owner-gated: English copy pass, Arabic release, legal review,
  security.txt Expires, first deploy, the app palette (row 65 — this phase inherits the
  app's standing state; it does not touch the app's own colors).
