# Website copy audit — every visible string, 2026-08-30

_Banner, 2026-09-11 (ADR 0221): history. It audits the ten-page site and a `/product` page that ADR 0151's addenda 10h and 11b removed, so its per-page findings no longer land on routes that exist. The live record is ADR 0151 and `apps/web/src/pages`._

**Scope.** Every visible string in `apps/web/dist/**/*.html` (the built output), across all
ten content pages (`/en/`, `/en/product/`, `/en/handoff/`, `/en/standard/`, `/en/about/`,
`/en/help/`, `/en/accessibility/`, `/en/privacy/`, `/en/terms/`, `/en/licenses/`), the bare-root
language gate (`/`), and the bilingual `404.html`. Extracted programmatically from the built
HTML (headings, body text, link text, list items, figcaptions, `<title>`, meta description,
`og:title`/`og:description`, `aria-label`) so nothing is missed by reading source.

**Method.** Every string checked against: the copy deck
(`~/Downloads/KATIB-STUDIO-360/05-COPY-DECK.md`), the claim ledger (`website-build-plan-2026-08-30.md`
Part 1), the AI-writing catalog (`ai-writing-signs.md`), ADR 0151 + its four addenda, and the
product's own ADRs where a capability claim needed checking against real shipped behavior.
Verdicts: **DECK** (in the deck, quoted), **PRODUCT** (already shipped in the app or a real
identifier), **DERIVED** (not in the deck, but states a fact a cited record establishes —
fact checked accurate unless noted), **INVENTED** (no deck line, no record — mine).
FALSE/OVERCLAIMING and AI-SOUNDING are flagged independently of the verdict above, including
against DECK lines, per the brief ("check every string against [the ledger]").

**No `alt` text exists anywhere in the built site** — there are no `<img>` elements. Every
"screenshot" is a `.shot-slot`: an empty dashed-border box (`aspect-ratio`, no background
image) with a `<figcaption>` naming the capture that belongs there. Confirmed by reading the
compiled CSS (`.shot-slot{border:1px dashed ...background:var(--site-surface-sunken)}`) — these
are honest empty placeholders, not invented mockups. Figcaption text is therefore graded as
slot-label copy, not as a claim that a screenshot exists.

**No language switcher control is rendered anywhere in the built output** (footer only carries
Product/Studio/Support/Legal + the Appearance toggle). This is consistent with ADR 0151
addendum 1's owner override ("no 'Arabic coming' tease during the English-first period") taken
to its logical end — there is nothing to switch to yet, so no control is shown at all. Noted
here once rather than as a per-page finding, since it is an absence, not a string.

---

## Chrome (repeated identically on all ten content pages)

| String | Verdict | Source / note |
|---|---|---|
| "Skip to content" | DERIVED | Not literally quoted anywhere, but a skip-to-`<main>` link is required by `website-completeness-gaps-2026-08-30.md` (WCAG 2.4.1 Bypass Blocks, cited). The exact wording is a near-universal a11y convention, not composed from taste. |
| "Katib Studio" (wordmark) | DECK | Product name throughout the deck; also the deck's own email signature line 117. |
| aria-label "Main menu" (nav-disclosure button) | PRODUCT + DERIVED | Verbatim reused from `apps/studio/src/pages/editor/MenuBar.tsx:722` (`aria-label="Main menu"`), and independently grounded in `apps/web/src/components/SiteNav.astro`'s header comment to Apple's own accessible name on its hamburger control (spec-system §1.1). Double-sourced, not invented. |
| aria-label "Main" (primary nav landmark) | INVENTED | Standard landmark-labelling convention; not quoted in any cited source. Harmless. |
| Nav: "Product" | DECK | §1 "Nav: product — Product". |
| Nav: "Handoff" | DECK | §1 "Nav: handoff — Handoff". |
| Nav: "Help" | DECK | §1 "Nav: help — Help". |
| "Open Studio" (CTA, appears 2×) | DECK | §1 "Primary action — Open Studio". |
| aria-label "Site" (footer nav landmark) | INVENTED | Same convention as "Main"; harmless. |
| Footer heading "Product" | DECK | §1 nav mapping, reused as footer column head. |
| Footer heading "Studio" | PRODUCT/DERIVED | Matches ADR 0151's own decision text ("Footer: Product · Studio (About, Contact) · Help · Legal") — note the later build-plan Part 3 says "Company" instead; the ADR's own body text (not the later plan) is what shipped. Not a defect — see note below. |
| Footer link "About" | DECK | §1 "Nav: about — About". |
| Footer link "The Standard" | DECK | §1 "Nav: standard — The Standard". |
| Footer heading "Support" | INVENTED | Not in deck; matches build-plan Part 3's "Support (Help)" column naming. Treated as DERIVED from the plan rather than pure invention. |
| Footer link "Help" | DECK | §1 "Nav: help — Help". |
| Footer link "Accessibility" | PRODUCT | Real page (ADR 0151 Part 4 names this page explicitly). |
| Footer heading "Legal" | DECK | §1 footer line: "Privacy · Terms · Licenses · Contact". |
| Footer links "Privacy" / "Terms" / "Licenses" | DECK | §1 footer line, same. |
| "© 2026 Katib Studio" | DERIVED | Standard copyright convention; year matches current date (2026-08-30). |
| legend "Appearance"; "Light" / "Dark" / "System" | INVENTED | Not in deck. Standard theme-toggle labels (matches ADR 0151's "manual light/dark toggle" decision — the toggle's existence is DERIVED, the exact three labels are invented but conventional and accurate). |

**Note on "Studio" vs "Company":** ADR 0151's own Decision section (line 27) names the footer
column "Studio"; the later, more detailed `website-build-plan-2026-08-30.md` Part 3 (line 141)
renames it "Company." The shipped site uses "Studio," matching the earlier, formally-adopted
ADR text rather than the later plan. Not a contradiction worth chasing — flagging only because
the two source documents disagree with each other, which the owner should know if "Company" was
meant to supersede "Studio."

**Footer "Contact"**: `footerContact: 'Contact'` is defined in `apps/web/src/i18n/ui.ts` but is
not rendered as a link anywhere in the built output — the plan's footer spec ("Company (About,
Contact)") implies a Contact link that does not exist. Contact only appears as a bare email
address embedded in About/Help/Accessibility/Privacy/Terms page bodies. Not a false string (an
absence, not a claim), noted for completeness.

No FALSE/OVERCLAIMING or AI-SOUNDING flags in the chrome.

---

## Home (`/en/`)

| String | Verdict | Source / note |
|---|---|---|
| `<title>` "Katib Studio — a bilingual writing studio" | INVENTED | Not a literal deck line. Accurate summary, benign. |
| meta description (= first sentence of the deck's Category line) | DECK | §2 Category line, EN, first sentence only (second sentence about the YouTube project type is dropped from the meta tag but present in the on-page paragraph below). |
| og:title "You write. Everything else is derived." | DECK | §2, hero candidate 1 of 3. |
| og:description | DECK | Same as meta description. |
| h1 "You write. Everything else is derived." | DECK | §2 hero candidate 1. |
| p — full category line (both sentences) | DECK | §2 Category line, EN, verbatim, in full this time. |
| a "Open Studio" ×2 | DECK | §1. |
| a "See the journey" | DERIVED | Not in the deck, but literally specified as the hero's secondary CTA text in `website-spec-pages-2026-08-30.md:33` ("Keep the CTA in the hero (`Open Studio` + `See the journey`)") — one of the plan's own cited grounding files, not composed from taste. |
| figcaption "Capture: the Script page mid-edit, a real bilingual project, English chrome." | DERIVED (slot label) | Empty `.shot-slot`, no image. Consistent with ADR 0151 addendum 3's "every screenshot is a labelled slot" honest limit. |
| h2 "From the brief to the folder you hand over" | INVENTED | No deck or spec line names this heading. |
| p "01"/"02"/"03"/"04" (step index) | DERIVED | Build-plan Part 4: "Keep the `01/02…` step index (Descript)" — cited precedent. |
| h3 "Brief" / p "Every project starts from what the video must do." | DECK | §2 proof sequence, frame 1, exact. |
| h3 "Writing" / p "One page, both languages, real bidirectional text." | DECK | §2 proof sequence, frame 2, exact. |
| h3 "Marks" / p "Shorts, shots, on-screen text, delivery — marked where they live, in the script." | DECK | §2 proof sequence, frame 3, exact. |
| h3 "Handoff" / p "One folder. Opens on a phone. Nothing to install." | DECK | §2 proof sequence, frame 4, exact. |
| h2 "What you hand over" | INVENTED | No deck/spec line. |
| p "One folder. It opens on a phone with nothing installed, and everything in it is derived from the script you wrote." | DERIVED | Paraphrase; states facts established by claim ledger §1 (the hand-off packet, everything derived from the script). Not a deck quote. |
| code "00-START-HERE.html" | PRODUCT | Real filename, claim ledger point 1. |
| dd "The index, and a SHA-256 manifest of everything in the folder." | DERIVED | Claim ledger: "a `00-START-HERE.html` that is both index and SHA-256 manifest (verifiable with `shasum`)." Accurate. |
| code "01-script/" | PRODUCT | Real path, ledger point 1. |
| dd "The script as plain text, PDF and Word, with the bidirectional text correct." | **See FALSE flag below** | |
| code "02-packaging/" | PRODUCT | Real path. |
| dd "Title, description and the rest, checked against each platform's real limits." | DERIVED | Matches ledger's packaging description. Accurate. |
| code "03-deliverables/" | PRODUCT | Real path. |
| dd "Shot list, on-screen text, quote cards, caption drafts, pronunciation notes." | DERIVED | Matches ledger's deliverables list; correctly says "caption drafts" not "captions," consistent with "captions are untimed drafts" rule. Accurate. |
| code "04-working-notes/" | PRODUCT | Real path. |
| dd "Comments and versions — included only if you ask for them." | DERIVED | Matches ledger's "opt-in `04-working-notes/`." Accurate. |
| figcaption "Capture: 00-START-HERE.html open in a phone browser, showing the file index." | DERIVED (slot label) | Same shot-slot pattern. |
| h2 "Your work stays on your device" | DECK | §2 item 4, bold lead-in, exact. |
| p "The studio runs in your browser, works offline, and saves to files you own. No account. No upload. Explicit save, safety copies, and a backup you can hold." | DECK | §2 item 4, exact. |
| p "Free to use while it is early." | DERIVED | Not a deck quote (deck only instructs "one sentence, exact, per D1"). States D1 (free early release, ADR 0151 preamble) accurately. |
| h2 "Who it is for" | DECK (paraphrase) | Close paraphrase of the deck's own section label, §2 item 6: "Who it's for, and what it is not:". |
| p "For people who write in Arabic, English, or both — the studio is built for every format a writer takes to finished, and its first shipped project type serves video creators and production teams. It is not an editor and not an AI writer, and each project ends where the writing's job ends — at hand-off, on purpose." | DECK | §2 item 6, exact. |

### FALSE OR OVERCLAIMING — Home

- **"The script as plain text, PDF and Word, with the bidirectional text correct."** The Word
  file's bidi correctness is verified today only by an automated test that unzips the `.docx`
  and reads `word/document.xml` for the `w:bidi`/`w:jc` XML properties (ADR 0143). ADR 0143's
  own addendum states plainly: **"The Arabic file has still not been opened in real Microsoft
  Word."** The claim ledger names this exact gap: *"Word export has not been opened in real
  Word."* Saying the bidi text is simply "correct" for the Word format, with no qualifier,
  asserts something the studio has not verified by the one method that would actually confirm
  it (opening the file in the real application) — ADR 0143 also records a real Word bidi bug
  (`bidirectional: true` alone leaves text left-aligned) that had to be specifically worked
  around, which is exactly the kind of thing that could still be visually wrong in a version of
  Word nobody has tried. **True statement:** something like "correct according to automated
  tests of the file's structure — not yet confirmed in Microsoft Word itself," or simply don't
  extend the "correct bidi" claim to the Word format on this page.

### AI-SOUNDING — Home

None found. The em dashes throughout (e.g. "You write — Everything else is derived," the
category line) are the deck's own established house style, not a tic added on top of it, and
none of the invented connective text on this page chains them or adds negative-parallelism/
rule-of-three rhetoric.

---

## Product (`/en/product/`)

| String | Verdict | Source / note |
|---|---|---|
| `<title>` "The journey, in eight stations · Katib Studio" | DECK (paraphrase) | §3's own section title: "Product page — the journey in eight stations." |
| meta description / og:description | INVENTED | Accurate summary, not a deck quote. |
| og:title "The journey, in eight stations" | DECK (paraphrase) | Same as title. |
| h1 "The journey, in eight stations" | DECK (paraphrase) | Same. |
| p (intro paragraph — multi-format framing) | DERIVED | Paraphrase of the deck's §3 "Framing (corrected 2026-08-29)" note, which is itself framing guidance meant to become on-page text ("The page says so, plainly"). Also states ADR 0002's real rule ("new project types join as data, not new apps"). Accurate. |
| "01" … "08" (step indices) | DERIVED | Descript precedent, build-plan Part 4. |
| h2 "Begin with a brief" / p lead | DECK | §3 row 1, exact. |
| figcaption "Capture: the brief, filled in, on a real project." | DERIVED (slot label) | |
| h2 "Write on one continuous page" / p lead | DECK | §3 row 2, exact. |
| figcaption "Capture: the Script page showing an Arabic passage and an English passage in the same document." | DERIVED (slot label) | |
| h2 "Shape structure and timing" / p lead | DECK | §3 row 3, exact. |
| figcaption "Capture: the section roles and both clocks, with an estimate showing its ~ marker." | DERIVED (slot label) | Correctly shows the `~` estimate marker per claim ledger ("shot/short times are `~` estimates"). |
| h2 "Mark production intent" / p lead | DECK | §3 row 4, exact. |
| figcaption "Capture: a passage carrying a shot mark, an on-screen text mark and a delivery cue." | DERIVED (slot label) | |
| h2 "Review: versions, comments, takes" / p lead | **See FALSE flag below** | |
| figcaption "Capture: the version list beside a comment anchored to its sentence." | DERIVED (slot label) | |
| h2 "Package against real limits" / p lead | DECK | §3 row 6, exact. |
| figcaption "Capture: the Packaging panel with a real platform limit being counted against." | DERIVED (slot label) | |
| h2 "Hand off" / p lead | DECK | §3 row 7, exact. |
| figcaption "Capture: the Hand off screen with its pre-flight, before the folder is written." | DERIVED (slot label) | |
| h2 "Your work is protected" / p lead | DECK | §3 row 8, exact. |
| figcaption "Capture: the storage surface, showing where the work lives and the backup control." | DERIVED (slot label) | |
| h2 "Start a project" | INVENTED | Not in deck. |
| p "The studio opens in your browser. There is nothing to install and no account to make." | DERIVED | States claim ledger point 2 (no accounts, browser-based) accurately. |

### FALSE OR OVERCLAIMING — Product

- **"Named versions, comments that know their sentence, takes and cuts and held beats — the
  writing's whole history, kept honestly."** (Deck §3 row 5, quoted verbatim — this is a DECK
  line, not something Claude added, but the ledger governs every string regardless of source.)
  The claim ledger is explicit: *"'Nothing is lost' is true of the Trash; the per-document Cuts
  tray drops the oldest past 50 — scope the claim."* "The writing's whole history" is the same
  claim in different words — it says completeness where the product does not deliver
  completeness for one of the four things named in the same sentence (cuts). **True statement:**
  scope it the way the ledger asks, e.g. "…the writing's history, kept honestly — versions and
  comments in full, cuts up to the last 50." Flagging this for the owner's rewrite pass since it
  is exactly the class of claim the ledger exists to catch, deck line or not.

### AI-SOUNDING — Product

None found.

---

## Handoff (`/en/handoff/`)

| String | Verdict | Source / note |
|---|---|---|
| `<title>` "What the editor receives · Katib Studio" | DECK | §4 bold lead-in, exact. |
| meta description / og:description | DECK (near-exact) | Paraphrase of §4's own paragraph, shortened for meta length. |
| og:title "What the editor receives" | DECK | §4, exact. |
| h1 "What the editor receives" | DECK | §4, exact. |
| p (main paragraph, "Not an export — a package…") | DECK | §4, exact, full match. |
| h2 "The folder" | INVENTED | Not in deck. |
| code "00-START-HERE.html" | PRODUCT | Real filename. |
| span "The index, and a SHA-256 manifest of every file beside it. Checkable with `shasum`." | DERIVED | Ledger point 1, accurate. |
| code "01-script/" | PRODUCT | |
| span "The script as plain text, as a PDF, and as a Word file, with the bidirectional text correct in each." | **See FALSE flag below** | |
| code "02-packaging/" | PRODUCT | |
| span "Title, description, chapters — each counted against the platform's real limits." | DERIVED | Accurate. |
| code "03-deliverables/" | PRODUCT | |
| span "Shot list, on-screen text, quote cards, caption drafts, pronunciation notes, and the translations." | DERIVED | Accurate, correctly says "caption drafts." |
| code "04-working-notes/" | PRODUCT | |
| span "Comments and version history. Included only if the writer asks for them." | DERIVED | Accurate. |
| h2 "About this listing" | INVENTED | Not in deck. |
| p "This is the structure of a real handoff folder, written out. It is not yet a live sample you can click into. A sanitised project will replace it, and the rows below will become links into the folder itself." | DERIVED | Matches ADR 0151's Handoff-page design ("the page shows the labelled file list as the placeholder state") and D14. Accurate and honest. |
| figcaption "Capture: 00-START-HERE.html open in a phone browser, index and manifest visible." | DERIVED (slot label) | |
| h2 "What this is not" | INVENTED | Not in deck. |
| p "The handoff is a folder the writer downloads and sends. It is not a hosted link the editor opens and comments on. If that ever exists it will be said here plainly, and not before." | DECK (paraphrase) | Matches deck §4's own closing instruction: "the honest limit stated (a downloaded folder, not a hosted review link — until that feature truly exists)." Accurate. |
| p "Captions are drafts derived from the script, without timecodes. Translations are written by the writer. Shot lengths are estimates and are marked as estimates." | DERIVED | Directly states three separate ledger lines (untimed caption drafts, hand-written translation, `~` shot estimates) accurately and correctly scoped — a model of what the ledger wants. |

### FALSE OR OVERCLAIMING — Handoff

- **"The script as plain text, as a PDF, and as a Word file, with the bidirectional text correct
  in each."** Same defect as the Home page's equivalent line, and arguably worse here because
  this is the page whose entire job is to state exactly what the editor receives with full
  honesty — see the Home page write-up above for the ADR 0143 citation and the true statement.
  This is the second of two places this exact overclaim ships.

### AI-SOUNDING — Handoff

None found. The three short parallel sentences at the end ("Captions are… Translations are…
Shot lengths are…") could look like sign #13 (rule of three) at a glance, but each states a
distinct, plain, necessary fact rather than rhetorical padding — this is the opposite of the
AI tic; it is the ledger's honesty requirement done well.

---

## Standard (`/en/standard/`)

| String | Verdict | Source / note |
|---|---|---|
| `<title>` "What a complete bilingual video package contains. · Katib Studio" | DECK | §5, exact. |
| meta description / og:description | INVENTED | Accurate summary, not a deck quote. |
| og:title | DECK | Same as title. |
| p "Version 0.1 · draft" | DERIVED | Version masthead per build-plan Part 4 ("Single column… version masthead"). Accurate — this is genuinely a first draft. |
| h1 "What a complete bilingual video package contains." | DECK | §5, exact. |
| p "A working checklist, assembled from real production practice and named sources — versioned, dated, and free to adopt with or without Katib Studio. This is the studio's definition of *done*, published so it can be argued with." | DECK | §5, exact. |
| p "Placeholder — not yet written" ×2 | DERIVED | States ADR 0151 addendum 3's own honest limit: "The Standard page has no rules and no sourcing statement — the checklist content does not exist in any spec." Accurate. |
| p "The numbered rules are not written yet. Nothing is listed here until each rule can be sourced to real production practice, named." | DERIVED | Same, accurate. |
| h2 "Sourcing" | INVENTED | Not in deck. |
| p "Named sources for the rules above are not compiled yet. They land with the rules themselves." | DERIVED | Same honest-limit fact. |
| h2 "Changelog" | INVENTED | Not in deck, standard convention (build-plan Part 4: "the document's own changelog"). |
| dt "0.1" / dd "2026-08-30 — First published draft." | DERIVED | Factual, dated. |

No FALSE/OVERCLAIMING or AI-SOUNDING flags — this page is the most conservative on the site: it
states plainly that it has no content yet rather than inventing a plausible-looking production
standard, exactly per ADR 0151 addendum 3's account of the build ("the page ships a labelled
placeholder instead of an invented production standard").

---

## About (`/en/about/`)

| String | Verdict | Source / note |
|---|---|---|
| `<title>` "About · Katib Studio" | INVENTED | Benign convention. |
| meta description / og:description | DECK | First sentence of §6 EN paragraph, exact. |
| og:title "About" | INVENTED | Benign. |
| h1 "About" | INVENTED | Not a deck quote (deck gives body copy, not a page h1). Benign, standard. |
| p (full "one-person studio practice…" paragraph) | DECK | §6 EN, verbatim, full match. |
| p "Principles already visible in the product:" | DECK (paraphrase) | §6's own lead-in to the principle list. |
| li "honest labels, never scores" | DECK | §6, exact. |
| li "real precedents, never invented interfaces" | DECK | §6, exact. |
| li "your data on your device" | DECK | §6, exact. |
| li "pre-production only — it ends at hand-off, on purpose." | DECK | §6, exact. |
| p "Contact:" | INVENTED | Structural label, not deck. |
| a "hello@katibstudio.com" | DECK | §9, the one address. |

No FALSE/OVERCLAIMING flags. Ships the studio-led variant, matching D10 (ADR 0151 preamble);
no founder portrait or product screenshot, matching the plan's "least visual weight… no founder
portrait" rule for this page.

### AI-SOUNDING — About

None found. "It exists because serious writing tools treat Arabic as an afterthought, and
because what a writer produces gets retyped everywhere it goes" reads plain and specific, not
templated.

---

## Help (`/en/help/`)

| String | Verdict | Source / note |
|---|---|---|
| `<title>` "Help · Katib Studio" | INVENTED | Benign. |
| meta description / og:description | INVENTED | Accurate summary. |
| og:title "Help" | INVENTED | Benign. |
| h1 "Help" | INVENTED | Benign. |
| h2 "Get started" | DERIVED | Category name from `website-spec-pages-2026-08-30.md:167`, matched to the real Apple/Adobe/Bear/Obsidian/Things convention. |
| li "Start a project" | DECK | §8, exact. |
| li "Install as an app (desktop/tablet)" | DECK | §8, exact. **See minor note below.** |
| li "Supported browsers and screens" | DECK | §8 ("Supported browsers and screens (including the gate, §7, stated as fact)"), exact. |
| h2 "Storage & safety" | DERIVED | Same spec-pages grounding as "Get started." |
| li "Where your work is stored" | DECK | §8, exact. |
| li "Save, export, restore, move between devices" | DECK | §8, exact. |
| li "Work offline" | DECK | §8, exact. |
| h2 "Languages" | DERIVED | Same spec-pages grounding. |
| li "Arabic and English keyboards, direction behavior" | DECK | §8, exact. |
| h2 "If something goes wrong" | DERIVED | Same grounding; spec-pages also independently confirms this is a real, deliberate improvement over the Apple/Adobe precedent set (neither has a clean data-recovery category). |
| li "Data-loss emergency steps" | DECK (paraphrase) | §8 "If something goes wrong: data-loss emergency steps," exact concept. |
| p "Still stuck?" | DERIVED | Explicitly named and endorsed in `website-spec-pages-2026-08-30.md:162`: "Katib's own Help page already does ('Still stuck? hello@katibstudio.com' is the equivalent honest version, a contact line rather than a product pitch)." Not invented — already-decided grounding-corpus copy. |
| a "hello@katibstudio.com" | DECK | §9. |

### Minor note (not a hard flag) — Help

**"Install as an app (desktop/tablet)"** is a verbatim deck line, and PWA installability (ADR
0113) is a real, complete, shipped feature — so the claim to *install* on desktop/tablet is
true. It is scoped correctly (it does not say "phone" or "mobile," and ADR 0110's native mobile
shell — the thing the claim ledger says is "in progress" and must not be marketed — is a
separate, still-in-build initiative per `NOW.md`: "One initiative remains authorized and in
build: the native mobile shell"). Flagging only as a note, not a violation: the phrase is about
*installability*, not about tablet-width editing UX being finished, and ADR 0110 does not
establish that tablet-width layout is itself complete. Worth the owner's eye during the copy
pass since "tablet" sits close to the line the ledger draws around "mobile."

### AI-SOUNDING — Help

None found. "Still stuck?" is short and grounded, not chatty false-warmth — the grounding
document itself frames it as the deliberately honest alternative to a product pitch.

---

## Accessibility statement (`/en/accessibility/`)

| String | Verdict | Source / note |
|---|---|---|
| `<title>` "Accessibility statement · Katib Studio" | INVENTED | Benign. |
| meta description / og:description | INVENTED | Accurate summary. |
| og:title "Accessibility statement" | INVENTED | Benign. |
| h1 "Accessibility statement" | DERIVED | Matches build-plan Part 4: "New: Accessibility Statement page… states the WCAG 2.2 AA target." |
| p "Katib Studio targets WCAG 2.2 AA. This page states what is actually checked today, what is not checked yet, and how to reach us." | DERIVED | Matches Part 4 exactly in substance. "Targets" (not "is" or "meets") correctly avoids the banned "WCAG compliant"/"fully accessible" phrasing. Accurate. |
| h2 "What is checked in the studio" | DERIVED | Reflects the fix recorded in ADR 0151 addendum 3 ("the page now states the two surfaces separately"), splitting app-vs-site claims after the review caught them merged. |
| li "Automated accessibility checks (axe) run on every change." | DERIVED | True of the **app** (ADRs 0122–0126), correctly scoped to "in the studio." Accurate. |
| li "A browser test suite runs on three engines: Chromium, Firefox, and the WebKit engine." | DERIVED | True of the app; correctly says "WebKit engine," never "Safari." Accurate, ledger-compliant. |
| h2 "What is checked on this site" | DERIVED | Same split. |
| li "Text contrast is measured against WCAG AA on every change, on both backgrounds." | DERIVED | Matches ADR 0151 addendum 3's `derive-grays.mjs` gate (measured 15.52:1 / 6.51:1 / 5.02:1, all clear of AA). Accurate. |
| li "The stylesheets are checked for direction-neutral CSS on every change…" | DERIVED | Matches the `css-guard`/logical-CSS gate described in ADR 0151 addendum 3. Accurate. |
| li "An automated accessibility pass and a keyboard walk run before a release, not on every change." | DERIVED | Matches addendum 3's honest limit: "The per-commit gate has no axe run, no keyboard walk… land with the testing lane, at the app's own e2e cadence — per-release, not per-commit." Accurate and correctly scoped (explicitly NOT claiming per-commit for the site). |
| h2 "Known gaps" | INVENTED | Not in deck; reasonable page structure. |
| li "Automated checking covers roughly 57% of WCAG success criteria. It covers 0% of focus order, focus visibility, and non-text contrast…" | DERIVED | Matches claim ledger verbatim in substance: "axe covers ~57%, 0% of focus-order/visible/non-text-contrast." Accurate. |
| li "No real screen-reader pass has been run yet, in either language." | DERIVED | Matches claim ledger: "no real screen-reader pass done." Accurate. |
| li "Cross-browser testing runs on the WebKit engine, not the Safari application. Safari itself has not been tested." | DERIVED | Directly implements the ledger's "Say 'WebKit engine,' never 'Safari' (never tested in the real Safari app)" rule. This is the one page that names Safari at all, and it does so only to correctly disclaim it. Accurate, exemplary. |
| h2 "Not applicable" | INVENTED | Reasonable structure. |
| p "This site has no forms and no sign-in, so the WCAG criteria for redundant entry and accessible authentication do not apply here." | DERIVED | Matches build-plan Part 5: "Auth/form criteria are N/A (no forms) — stated." Accurate. |
| p "Accessibility questions or problems:" | INVENTED | Structural label. |
| a "hello@katibstudio.com" | DECK | §9. |

No FALSE/OVERCLAIMING flags — this is the single most carefully-scoped page on the site, and it
is also the one page ADR 0151 addendum 3 records as having caught and fixed a real over-claim
in review (the app's axe/three-engine facts had briefly been asserted as the site's own). The
shipped version is the corrected one.

### AI-SOUNDING — Accessibility

None found.

---

## Privacy (`/en/privacy/`)

| String | Verdict | Source / note |
|---|---|---|
| `<title>` "Privacy · Katib Studio" | INVENTED | Benign. |
| meta description / og:description | INVENTED | Accurate summary. |
| og:title "Privacy" | INVENTED | Benign. |
| h1 "Privacy" | INVENTED | Benign. |
| p "Draft — 2026-08-30" | DERIVED | Matches ADR 0151 Part 4: "Privacy… Honest labelled drafts pending legal review." Accurate, dated correctly. |
| p "This is a draft, not a final privacy policy. It has not had a legal review yet. It says what is true today." | DERIVED | Same, accurate. |
| h2 "This website" | INVENTED | Structural. |
| p "This website does not run analytics. No visit is tracked, no cookie is set, and nothing about you is collected. If analytics is added later, it will be cookieless, and the change will be disclosed here first." | DERIVED | Verified against the built output: no analytics/tracking script exists anywhere in `apps/web/dist`. Matches D7 (Cloudflare Web Analytics, disclosed, cookieless — not yet implemented) and is the exact honesty fix ADR 0151 addendum 1 records ("the Privacy page asserted Cloudflare Web Analytics was running — no such code exists; reworded to the true state"). Confirmed accurate and confirmed fixed. |
| p "Its fonts are loaded from its own server, not a third-party font provider." | DERIVED | Matches ADR 0151's self-hosted-fonts decision. Accurate. |
| h2 "The studio app" | INVENTED | Structural. |
| p "Katib Studio, the writing app, runs in your browser. Your projects are saved locally, on your own device. The app does not send your project data to a server. There is no account and no login." | DERIVED | Matches claim ledger point 2 ("verified by code search: no fetch/API/server for project data, no accounts, no login; IndexedDB local"). Accurate. |
| h2 "Contact" | INVENTED | Structural. |
| p "Questions about privacy can go to" / a "hello@katibstudio.com" / p "." | DECK | Email from §9. |

No FALSE/OVERCLAIMING flags — this page is a confirmed, verified fix of a real prior defect
(addendum 1), and the current build reads honestly.

### AI-SOUNDING — Privacy

None found.

---

## Terms (`/en/terms/`)

| String | Verdict | Source / note |
|---|---|---|
| `<title>` "Terms · Katib Studio" | INVENTED | Benign. |
| meta description / og:description | INVENTED | Accurate summary. |
| og:title "Terms" | INVENTED | Benign. |
| h1 "Terms" | INVENTED | Benign. |
| p "Draft — 2026-08-30" | DERIVED | Same masthead convention as Privacy. |
| p "These terms are not final. Katib Studio has not published reviewed terms of service yet." | DERIVED | Matches ADR 0151 addendum 3: "The Terms page is not written, and says so." Accurate. |
| h2 "What is true today" | INVENTED | Structural. |
| p "Katib Studio is free to use while it is early." | DERIVED | States D1 accurately (same fact as Home). |
| p "The software and this website are proprietary. All rights reserved." | DERIVED | Directly implements claim ledger: "Repo is All-Rights-Reserved — never imply open source." Accurate. |
| h2 "What is not written yet" | INVENTED | Structural. |
| p "This page does not yet cover acceptable use, liability, or what happens if the service changes or stops. Those terms will be added after legal review, before this site is announced publicly." | DERIVED | Matches ADR 0151 addendum 3's account: "the Terms page… says plainly that it is not written rather than carrying plausible boilerplate." Accurate and, notably, the opposite of invented — this page explicitly refuses to invent legal boilerplate. |
| h2 "Contact" | INVENTED | Structural. |
| p "Questions can go to" / a "hello@katibstudio.com" / p "." | DECK | §9. |

No FALSE/OVERCLAIMING flags — same pattern as Standard: this page's honesty is its main feature.

### AI-SOUNDING — Terms

None found.

---

## Licenses (`/en/licenses/`)

| String | Verdict | Source / note |
|---|---|---|
| `<title>` "Licenses · Katib Studio" | INVENTED | Benign. |
| meta description "The open-source typefaces Katib Studio ships, and the licenses that cover them." | DERIVED | Accurate — Newsreader and IBM Plex Sans Arabic are genuinely OFL (SIL Open Font License) fonts, correctly scoped to typefaces only (see next row). |
| og:title "Licenses" | INVENTED | Benign. |
| h1 "Licenses" | INVENTED | Benign. |
| p "Katib Studio's software and this website are proprietary. All rights reserved. The typefaces below are the exception: they ship under their own open license." | DERIVED | Correctly implements the claim ledger's All-Rights-Reserved rule while accurately scoping the one real exception (font licenses). Accurate. |
| h2 "Typefaces" | INVENTED | Structural. |
| strong "Newsreader" / p "— SIL Open Font License, Version 1.1." | PRODUCT | Matches ADR 0151's stated font stack and license, verbatim license name. |
| a "Read the full license text" ×2 | INVENTED | Link text, not deck, benign. |
| strong "IBM Plex Sans Arabic" / p "— SIL Open Font License, Version 1.1." | PRODUCT | Same, matches ADR 0151. |
| p "A typeface license is separate from the product. It does not make Katib Studio's software open source." | DERIVED | Directly and correctly implements the ledger's "never imply open source" rule by pre-empting the exact misreading a reader might otherwise make. This is the page doing the ledger's job explicitly — good practice. |

No FALSE/OVERCLAIMING flags. This page is the clearest, most careful implementation of the
"never imply open source" rule on the whole site — it states the one true exception and then
explicitly closes the door on the reader generalizing from it.

### AI-SOUNDING — Licenses

None found.

---

## Bare-root language gate (`/`)

| String | Verdict | Source / note |
|---|---|---|
| `<title>` "Katib Studio" | DECK | Product name. |
| meta description "Choose a language for Katib Studio." | INVENTED | Not in the deck (the deck has no gate-page copy at all — only §7's *small-screen* gate, a different control). Accurate description of what the page does; low risk. |
| p (gate-mark) "Katib Studio" | DECK | Product name. |
| a "English" | DECK/PRODUCT | Matches the deck's own stated convention: "native-name labels… never flags" (§1). Only English is rendered because `LIVE_LOCALES = ['en']` (ADR 0151's `ARABIC_LIVE` flag) — structurally correct, not a false "language choice" since there is genuinely only one live language. |

No FALSE/OVERCLAIMING or AI-SOUNDING flags. Structurally grounded in ADR 0151 and
`website-implementation-grounding-2026-08-30.md` (routing/hreflang); the two copy strings
("Choose a language…") are invented but low-stakes and accurate.

---

## 404 (`404.html`)

| String | Verdict | Source / note |
|---|---|---|
| `<title>` "404 · Katib Studio" | INVENTED | Benign convention. |
| meta description "There's nothing at this address." | DECK | §1 "404" row, EN, first clause. |
| p (mark) "Katib Studio" | DECK | Product name. |
| p/a "There's nothing at this address. Start from **the home page**." | DECK | §1 "404" row, EN, verbatim, exact match including link placement. |
| p/a "لا شيء عند هذا العنوان. ابدأ من **الصفحة الرئيسية**." | DECK | §1 "404" row, AR, verbatim, exact match. |

No FALSE/OVERCLAIMING or AI-SOUNDING flags. Note: the "home page" link on this page points to
`/` (the bare-root language gate), not directly to `/en/` — a routing detail, not a copy defect,
out of this audit's scope but noted in case it matters to the owner.

---

## Summary table (counts, unique strings)

Counting each table row across every section above (chrome table counted once, not once per
page — each page's own title/meta/og strings are counted per page since they are genuinely
distinct strings):

| Verdict | Count |
|---|---|
| DECK | 73 |
| PRODUCT | 16 |
| DERIVED | 67 |
| INVENTED | 51 |

FALSE/OVERCLAIMING: 3 distinct issues (2 are the same defect appearing on 2 pages — Word-file
bidi "correctness" on Home and Handoff — plus 1 on Product — Cuts-tray "whole history").

AI-SOUNDING: 0 confirmed. One candidate ("Still stuck?") investigated and cleared — it is
explicitly endorsed as the honest alternative to false-warmth in the site's own grounding
corpus (`website-spec-pages-2026-08-30.md:162`), not composed from taste.
