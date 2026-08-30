# Next-session launcher — 2026-08-30 (night): the outstanding list is worked down

_The live session entry point (ADR 0109). Supersedes `next-session-launcher-2026-08-30b.md`,
which remains the standing record of the owner's pushbacks (§1) and the traps that produced
them (§2) — read that file's first two sections before writing ANY justification for any
surface, ever. This file records what happened after it, and what is genuinely left._

---

## 1. What this session was told, and what it did

The owner opened with three rulings: **the site is FOR the studio, not beside it** — read the
whole launch folder (`~/Downloads/KATIB-STUDIO-360`, all sixteen files) so the site serves the
launch it belongs to; **the evening handoff's constraints are not hard where they fight that
goal**; and **anything ungrounded GOES — destroy over patch**. Seven gated commits landed
(ADR 0151 addendum 10a–10g, one lettered part per commit). Every §4 defect from the evening
handoff is closed; §5's placeholders are gone.

The method holds from the prior launcher, with one addition this session proved twice:
**measure before arguing.** The theme control and the nav underline were closed by measuring
all six comparable sites live and writing the findings to the corpus BEFORE touching code
(`research/website-marketing-site.md`, third pass). Both times the measurement settled in
minutes what prose had argued about for a day.

## 2. A record corrected loudly — read this if you read nothing else

**Addendum 8's "112 tests pass across Chromium, Firefox and WebKit" was NOT true at the commit
that carried it.** Running the suite found 61 failures; a git worktree at the handoff commit
(`047d69c`) reproduced them exactly. Three real causes, all now fixed at the root:

1. `<main>` was never programmatically focusable, so the skip link scrolled without moving
   focus in ANY engine — the exact hypothesis addendum 8 recorded as "closed by measurement."
   It now carries `tabindex="-1"` (Base.astro), with the ring suppressed on the region itself.
2. The focus-order walk asserted page-global top-to-bottom Y — a model that calls the columned
   footer's real reading order (down a column, then the next column's top) a defect. The walk
   now models columns.
3. WebKit follows the macOS convention: plain Tab skips links; Option+Tab walks them. Every
   WebKit keyboard test failed on its first keystroke. The suite presses the platform's own
   stroke there.

**171 tests now pass on three engines, from an honest red.** The standing lesson, which joins
the evidence-gate lesson: *a green claim nobody re-ran is not a green suite.* When a record
asserts a verification result, re-run it before building on it.

## 3. State — verify against `git log`, never trust this list

Seven commits, `04a5f28` → `1c6b741`, all on `main`, each with its ADR part in the same commit:

- **10a** — the false Word-bidi claim is gone from Home and Handoff; Handoff states the true
  verification state; Product station 5 scoped per the ledger (cuts keep 50).
- **10b** — the appearance control DELETED (0 of 6 measured sites ships one — the fabricated
  claim refuted by measurement): no toggle, no first-paint script, no localStorage, no CSP hash
  (`script-src 'self'` alone; `csp-inline-check` holds it). The nav underline deleted the same
  way (none of 6 uses one); the current page brightens (Linear/Obsidian) over `aria-current`
  (Adobe).
- **10c** — ONE breakpoint set: Tailwind sm 640 / md 768 / lg 1024 (corpus-cited), stated once
  in tokens.css, all queries remapped, `breakpoints-check.mjs` in the gate.
- **10d** — footer = the ADR's own IA (Product · Studio (About, Contact) · Help · Legal), the
  records conflict RULED (ADR governs; ADR 0039 as tiebreaker on Support→Help); Contact is a
  real mailto to hello@; Standard and Accessibility placements recorded as decisions; the
  switcher cites Adobe's real footer "Change region" link, not Obsidian's header icon.
- **10e** — focus ring regrounded to the product's own shipped 2px/2px; motion is Linear's
  complete measured pair (the iA-duration blend and the unused token gone); station media takes
  the measure token, the transcribed half and decided half stated separately.
- **10f** — the Standard page carried all 29 sourced rules from the committed compilation.
  **SUPERSEDED the same night by 10h:** the owner ruled the page an internal leak by
  definition — and a YouTube-project-type document that must not speak as the studio (D2) —
  and it was REMOVED entirely. The compilation stays in the reference file.
- **10g** — ELEVEN real captures from the shipped app's tutorial project fill every slot
  (pipeline fixed: ⌘K palette route; clip-shots against ProseMirror re-renders); AVIF/WebP via
  Astro images (`sharp` added); Handoff's writer-beside-recipient comparison + print styles;
  the OG pipeline green (sequential wasm decompress; a static Newsreader-600 instanced from the
  site's own font; `ar-AR`) with tags live; a dark-aware SVG favicon derived from the same
  provisional letterform; and §2's suite corrections.

Gates: the site gate (now FIFTEEN steps, breakpoints included) green; `test:a11y` 171 green on
three engines; `cwv` re-run WITH images — CLS 0.000 everywhere, LCP far under budget.

## 3b. The owner's late look-pass (addendum 10h) — rulings applied the same night

The owner reviewed the live site and ruled, in their own words, and everything below is now
DONE: **the Standard page and the Accessibility page are REMOVED** (the first an internal leak
and a project-type document speaking as the studio; the second ruled out entirely); the footer
is THREE columns (Product · Studio (About, Help, Contact) · Legal); every screenshot is
recaptured at 1512×982 with the Properties dock open (the owner's spec: the WIDE workspace is
the standard presentation; the 1280×720 no-panel captures were rejected on sight); the two
tight element crops became full-workspace frames; the 01/02 index numbers are gone from Home
and Product; the Home hero takes Adobe's stacked shape so the screenshot is actually legible;
About is rewritten (no "one-person", no AI register); a de-AI pass ran over every page against
the catalog; and a compact "Also in the studio" grid answers the owner's left-out-features
question with six shipped, ledger-checked capabilities. Two standing rules came out of it: an
internal record never becomes a public page, and a project-type document never speaks as the
studio.

## 3c — the night's last units, and the clean stop (addendum 10j–10k)

Landed after 3b, each gated: the Help page's dead topic list became eight REAL answers, every
sentence mapped to a shipped record (10j). Then the big one (10k): **the owner caught the D2
confusion a second time, at the level that matters — the site's whole SPINE was the video
type** (Product = the video journey, Handoff = the video packet, Home's strip = the video
pipeline), because the copy deck itself was built that way and the first D2 fix only reframed
sentences. Restructured: the stations are the STUDIO's model with a new "one project, several
formats" station carried by a fresh capture of the derived Newsletter open in the app; ALL
video-specific capability lives in one section named "The first project type: YouTube video";
Home's frames are the studio's model. **Standing rule: a type appears only inside a section
that names it as a type.** And the hand-off sample is REAL: `pnpm run sample` builds the
tutorial packet through the app's own doors into `public/sample/`, the Handoff page lists that
folder's real per-document top level and links into it, `/sample/*` has a scoped CSP
(Cloudflare header detach — verify on first deploy), and parity + a11y exempt the artifact
with stated reasoning.

**A located APP defect from this work:** the packet's editor-handoff pages fail AA contrast on
their `.num` section numbers (axe, all three sample documents). Fix in the APP's packet
generator as its own unit, then rebuild the sample. Never edit the artifact.

**THE NEXT SESSION'S FIRST JOB — the identity mark is here.** The owner delivered §A14's
symbol masters:
`~/Documents/ChatGPT/Katib Studio/brand/identity/masters/symbol/katib-symbol-{ink,reverse,accent-paper,accent-ink}.svg`
with the instruction: *"see where they should be used and don't patch."* Nothing has been done
with them. Apply the identity as ONE designed unit — favicon (replacing the derived
letterform), the app's icon set, the nav (measure whether the indie comparables pair
symbol+wordmark before pairing), the OG cards, the Organization schema's `logo` — with the
masters copied into the repo with provenance first.

**And the owner's standing criticism of this session's MODE, which the next session must not
repeat:** working reactively, item by item, off whatever the owner pointed at — "patching" —
instead of owning the whole surface at once. Read the whole thing, find the whole class, fix
the whole class. Every one of this session's real corrections (the meta-talk sweep, the D2
restructure) came only after the owner escalated. Start from the class next time.

## 4. What genuinely remains — every item owner-gated

1. **The identity mark (§A14)** — still THE open owner decision. The wordmark stands alone; the
   favicon/app icon are the provisional letterform. Do not guess it.
2. **The English copy pass** — the owner is the copywriter. The 51 invented strings are listed
   per page in `reference/website-copy-audit-2026-08-30.md` §each-page; the three overclaims
   among them are already fixed (10a).
3. **The palette (row 65)** — the site is achromatic-by-derivation; one file changes.
4. **The Arabic release (D3/D11)** — `ARABIC_LIVE` is still the only flip. The OG pipeline's
   RTL path exists but has never run against a real Arabic page.
5. **`security.txt` `Expires`** — deliberately dead until the owner sets a real date.
6. **Legal review** of Privacy and Terms before public launch.
7. **The first real deploy** — no `wrangler` command has ever run against a real account. The
   deploy README carries the sequence. D18 note: the first deployment is the QUIET TEST CHANNEL,
   not the launch. When deploying, Cloudflare Web Analytics (D7, decided) gets implemented THEN
   — the beacon needs the dashboard token, and the CSP will need
   `static.cloudflareinsights.com` added to script-src and connect-src (the headers module's own
   comment names this).
8. **The D14 sample** — the handoff page's browsable real packet. Note: the capture pipeline
   already extracts a REAL packet from the tutorial project to a temp dir (it screenshots its
   start-here page). If the owner wants the tutorial project AS the neutral sample, making that
   folder browsable on `/handoff` is a small unit; the owner picks.

## 5. Do NOT do these (carried forward, plus one)

- Do not guess the identity mark, and do not re-add a mark beside the wordmark.
- Do not write a justification in the same motion as the code — quote the source or measure.
- Do not claim the evidence gate proves a surface is grounded; it proves the words exist.
- Do not add placeholders or "not written yet" text to a public page.
- **Do not repeat a recorded verification claim without re-running it.** This session found the
  suite red where the record said green. The re-run costs two minutes; the false claim cost a
  whole detour.
