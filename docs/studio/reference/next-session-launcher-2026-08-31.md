# Next-session launcher — 2026-08-31: the identity is applied, the site mirrors the studio

_The live session entry point (ADR 0109). Supersedes `next-session-launcher-2026-08-30c.md`,
whose §3c job — apply the delivered identity as one designed unit — is DONE, and whose
standing method warnings (via 2026-08-30b §1–§2: quote or measure before justifying; a green
claim nobody re-ran is not green; fix the class, not the instance) remain binding. Read those
two sections before writing any justification, still._

## 1. What this session did (verify against `git log`, seven commits `da356f0` → HEAD)

The owner's directive: the STUDIO APP is the source of truth for colors and fonts; verify the
ChatGPT-built identity package against it BEFORE applying; apply the identity consistently
across site and app; rebuild the site's structure against measured convention (the owner
judged it off end to end); `/` goes straight to `/en` while Arabic is unreleased; the studio
is the SUBJECT and the YouTube type is a named worked example, never the spine; nothing
improvised. The committed plan (blueprint written before any page edit, on the owner's order)
is `reference/identity-application-grounding-2026-08-31.md`.

- **The package PASSED verification** (spec §1): every hex in all 24 masters is a real shipped
  studio value (paper/ink/dark pair + the ADR 0148-addendum-3 terracotta), and its type system
  is the studio's own. Masters live at `brand/identity/` with provenance. §A14 is CLOSED
  (ADR 0152).
- **The site wears the studio's palette verbatim** (ADR 0151 addendum 11a): both themes are
  the product's EFFECTIVE values — base.css overrides included (the dark ink-faint fix the old
  "verbatim" set had missed), accent, hovers, on-accent inks, focus-ring-is-accent.
  `palette-check.mjs` replaced `derive-grays.mjs` in the gate: drift check against BOTH
  product files + AA/non-text floors on all 24 painted pairs (light accent-on-page reproduces
  the identity book's own 5.95:1).
- **The identity applied** (ADR 0152 b–c): site favicon/icon set (pixel-verified), nav =
  the EN horizontal lockup (symbol inline at the lockup master's measured ratios beside the
  spec'd live-text wordmark; 4-of-13 fourth-pass precedent + Obsidian's brand page), OG cards
  on the delivered template's ink colorway with the symbol read from the repo master,
  Organization `logo`, and the app's own four icons byte-identical to the package (full studio
  gate green in a worktree, cherry-picked).
- **/product merged into Home** (addendum 11b): the fourth research pass measured 13
  comparables — 12 of 12 single-product sites tell the complete story on home. The
  eight-station narrative, the named YouTube-type section (D2 frame intact) and the grids
  moved verbatim; the four-frame strip and duplicate CTA close were cut; nav = Handoff · Help;
  footer Product column = Open Studio + Handoff. The root x-default now carries a
  data-conditional instant forward to `/en/` (mirrors the Worker's single-locale rule; the
  Arabic flip restores the chooser mechanically).
- **The owner's live look-pass, fixed at the pattern each time (addendum 11c):** the hero's
  Adobe+Linear blend → the measured centered stack with the symbol (Apple FCP's live-read
  54px form; Obsidian's current hero was re-measured and is text-only — pre-2026-08-31
  Obsidian hero notes are historical); standalone bands center, media bands keep the
  editorial column; the capability grids are card grids (Adobe's measured word); the symbol
  is ONE component (`BrandSymbol.astro`); the social row (X/Instagram @katibstudio,
  LinkedIn company/katibstudio, Facebook @katibstudio.ktb) is Obsidian's measured footer
  icon row, URLs defined once and mirrored into the schema's `sameAs`. Corpus fifth pass
  carries all four live reads.
- **The hand-off packet reads plainly (ADR 0027 addendum):** the owner caught AI-register
  prose in the generated HTML; the GENERATOR's English and Arabic chrome strings were read
  against the signs catalog and rewritten (em-dash splices, negative parallelisms, the
  self-referential blurb, unasked-for defenses), the `.num` AA failure cleared
  (#888→#555, 7.46:1 — the launcher §3.5 item is DONE), one stale "per section" fact
  corrected (B11/ADR 0105), `PUBLISH_BUILDER_REVISION` bumped, and the browsable sample +
  phone capture rebuilt from the fixed app. The capture stays the vehicle (the phone frame
  carries the opens-on-a-phone fact; the real artifact is one click away under /sample/).
- **Verified**: site gate (14 steps) green per commit; **123 browser tests green on three
  engines** (the root's axe pair correctly became a forward test while the refresh exists);
  CWV within budget on all 7 pages; app gate fully green (1209 core + 2075 studio).

## 2. Corrections worth carrying

- The six-site "no site pairs mark+wordmark" finding is SUPERSEDED by the 13-site fourth pass
  (4 pair them; brand pages prescribe the lockup). Recorded in SiteNav's comment and ADR 0152b.
- The site's old dark ink-faint (`#8a8680`) was NOT the app's effective value — base.css's
  readability fix (`#9DA0A9`) is. "Verbatim" now means the CASCADE's result, and
  palette-check reproduces the cascade.

## 3. What genuinely remains — owner-gated unless marked

1. **The English copy pass** — the owner is the copywriter; the merged Home carries the same
   deck-scaffold lines (`reference/website-copy-audit-2026-08-30.md` still lists them).
2. **The palette question (row 65)** stays the APP's; the site now follows the app
   mechanically through palette-check.
3. **The Arabic release** (D3/D11) — `ARABIC_LIVE` is still the one flip; the root chooser
   and the axe pair return with it. The AR OG path has still never run against a real page.
4. **`security.txt` Expires** · **legal review** · **the first real deploy** (unchanged; the
   deploy README carries the sequence; D18: first deploy is the quiet test channel).
5. **DONE the same night:** the packet's `.num` AA defect is fixed at the generator and the
   sample + capture are rebuilt (ADR 0027 addendum) — nothing left on this row.
6. **Social templates** (LinkedIn/YouTube/avatars) sit in `brand/identity/templates/` for the
   owner's platform uploads; nothing in-repo consumes them.
7. The OPEN-QUESTIONS §A queue (A18, A17, A15, A13 …) is untouched by this phase — raise
   early next session.

## 4. Do NOT (carried forward)

- Do not re-derive or "improve" the identity artwork — `brand/identity/` masters are the
  record; colors change only with `warraq.css`/`base.css` (and palette-check will catch it).
- Do not write a justification in the same motion as the code — quote or measure first.
- Do not repeat a recorded verification claim without re-running it.
- Do not let any page speak as the video type — a type appears only inside a section that
  names it as a type (owner, third statement, 2026-08-31).

## 5. The dawn batch — the owner's second live review (verify against git log, 9 more commits)

Landed after §1, each unit full-gate green: the packet's SECOND read (round one's label-dash
and explainer exemptions revoked — ADR 0027); the app-wide explainer de-slop sweep, 23 files,
facts kept (ADR 0150 addendum 3, plus a two-string met-by follow-through); the identity
INSIDE the app from a fresh 12-app corpus pass — Help ▸ About with the symbol, the wall in
the site's lockup, the chrome mark-free BY MEASUREMENT (ADR 0152 part d;
`research/in-app-identity-placement.md`); the tutorial's owner-approved Al-A'sha verse,
staggered by the owner's own whitespace mechanism (ADR 0034 addendum 5); Home's focused
station media + the phone capture now Handoff-only (ADR 0151 addenda 11d–11e, owner-accepted);
all site artifacts rebuilt from the corrected app. Measured answers given: theme toggle NO
(0/6), site articles/newsletter NOT YET (the 360's own staging), CTA set complete (Linear's
Open-app precedent). NEW standing facts: **the owner's disk hit 100% twice** (agents freed
only regenerable caches — flag it, it is not repo-caused); **studio CSS budget at 29.72/30 kB**
(the next CSS-adding unit likely trips it — raise via ADR or trim); the FF teleprompter e2e
timeout is recorded under B12; the About surface shows NO version because no real version
source exists (a version constant is a candidate unit if the owner wants one).
