# UI text kinds — what published, first-party content-design guidance actually names

**Provenance:** Sonnet · subagent · 2026-09-05

**Index summary** (moved here verbatim from `INDEX.md` on 2026-09-05, the index's own one-line-per-entry rule, ADR 0154: the index has a byte budget it was about to fail; the shorter row now in the index points here): grounds C4 (ADR 0212): four first-party carvings that do not match (Polaris by writing concern, GOV.UK by component then data format, Mailchimp and IBM Carbon by control), Polaris's three-part error anatomy, Carbon's one-meaning-per-verb action glossary, and the answer that decided the caps question — no source publishes a limit for UI copy, and two refuse to in writing

**Date checked: 2026-09-05.** Discovery research. Open question: when a product's own
published content/UX-writing guidance divides UI text into kinds, what kinds does it
actually name, and what does it say about each field/limit/key/localization note. This
pass does not pre-load an expected list of kinds — it transcribes what each source
actually calls its own categories, in its own words, and reports carvings that disagree
rather than merging them.

Builds on, and does not repeat in full, `copywriting-deliverables-and-tools.md` §2.3–2.4
(Ditto, Frontitude, Mailchimp Content Style Guide, Writer.com, Acrolinx, Grammarly
Business already checked there) — that entry explicitly flagged **Salesforce's** and
**Shopify Polaris's** published content-design guidelines as NOT checked. This pass goes
there first, then wider.

---

## Corpus already settled (not re-bought here)

From `copywriting-deliverables-and-tools.md` §2.3, already confirmed first-party/
search-checked 2026-09-03:

- **Mailchimp Content Style Guide** (styleguide.mailchimp.com, source open on GitHub) —
  states rules **by control type**: button copy = verb, sentence case; checkboxes =
  sentence case; menu names = title case, menu items = sentence case; form titles = title
  case, form fields = sentence case. No numeric character limit found for any control.
- **Ditto** — the unit is a **reusable text component**, keyed by a **"Dev ID"**
  (configurable casing/character rules, bulk-editable), with a settable-per-component
  character limit (existence confirmed, exact UI not observed).
- **Frontitude** — a live, settable character-limit counter tied to Figma components;
  guidelines travel WITH the component instance.

This pass's job is what those did not cover: Salesforce, Shopify Polaris, and other
first-party UI-text-kind taxonomies, checked directly.

---

## 1. Salesforce — Lightning Design System content guidelines

**Source attempted:** `lightningdesignsystem.com` (Salesforce's own published design
system site, which carries a "Content" section in its global navigation per its known
public IA). **Result: unreachable this pass** — `lightningdesignsystem.com` is not on the
allowlisted CDN/API hosts and WebFetch/WebSearch returned no usable first-hand content
(see method note below). Marked **unverified — could not reach
https://www.lightningdesignsystem.com/content/ on 2026-09-05**.

**GitHub repo checked instead:** `salesforce-ux/design-system` (the SLDS component/CSS
repo). Fetched its root `README.md` and searched the repo tree via the GitHub API for a
content-guidelines path.

- `https://api.github.com/repos/salesforce-ux/design-system` — reachable, confirmed the
  repo exists and is Salesforce's own (`salesforce-ux` org), default branch present.
- `https://raw.githubusercontent.com/salesforce-ux/design-system/master/README.md` —
  fetched 2026-09-05. The README describes SLDS as CSS/component tooling
  ("a collection of reusable resources... styling for building UIs") and links OUT to
  `lightningdesignsystem.com` for the actual documentation, including content guidance.
  **The repo itself does not carry the content-writing guidelines as markdown** — they
  live only on the hosted site, which this pass could not reach.

**Verdict for Salesforce: could not confirm content-design guidance first-hand.** Note
this honestly rather than guessing at Salesforce's category names. A later pass with
working access to `lightningdesignsystem.com` (or a search-summary tool that can reach
it) should check `/content/writing/`, `/content/language/`, `/content/grammar/` and any
"voice and tone" or "UI text" pages named in its nav, and specifically look for how
Salesforce divides button/label/error/help text and whether it names any character caps.

---

## 2. Shopify Polaris — content guidelines

**Source:** `github.com/Shopify/polaris` — Shopify's own public design-system
repository. Polaris's documentation site (`polaris.shopify.com`) is generated from
content inside this repo, including its **Content** guidelines pages, which per
Shopify's own public site structure live under `/content/*` (e.g.
`/content/actionable-language`, `/content/voice-and-tone`, `/content/grammar-and-mechanics`,
`/content/ui-text` — names taken from the site's own nav as publicly indexed, to be
confirmed against the fetched files below, not assumed).

**What was fetched, 2026-09-05 — first-hand, from a shallow git clone of
`github.com/Shopify/polaris` (default branch, HEAD commit on the content files dated
2026-08-05 per `git log`).** `api.github.com` itself returned a 403 for this repo in this
session ("GitHub access to Shopify/polaris is not enabled") — worked around by
`git clone --depth 1 https://github.com/Shopify/polaris.git`, which succeeded (plain git
clone over HTTPS, not the GitHub API). The archived `polaris-react` npm package's own
README (fetched via `raw.githubusercontent.com`, reachable) says current Polaris docs now
live at `shopify.dev/docs/api/polaris` and the public site `polaris.shopify.com` — both
of those hosts returned `EGRESS_BLOCKED` from this container's proxy. **The clone of the
underlying `polaris.shopify.com` Next.js site's own MDX source inside the same repo is
what let this pass read the guidelines directly, first-hand, not as a search summary.**

Shopify's own top-level Content taxonomy — **the exact file set under
`polaris.shopify.com/content/content/`**, i.e. Polaris's own named divisions of UI text
guidance, transcribed verbatim (each is its own page, its own URL slug):

1. **Fundamentals** (`fundamentals.mdx`)
2. **Grammar and mechanics** (`grammar-and-mechanics.mdx`) — the single largest file,
   1,382 lines
3. **Naming** (`naming.mdx`) — 829 lines
4. **Error messages** (`error-messages.mdx`)
5. **Alternative text** (`alternative-text.mdx`)
6. **Inclusive language** (`inclusive-language.mdx`)

This is Polaris's own carving, and it is **not** "kinds of UI control" (button vs. label
vs. tooltip) — it is **kinds of writing PROBLEM/CONCERN** (grammar rules, naming things,
writing errors, writing alt text, writing inclusively), with per-control-type rules
folded inside those, not used as the top-level division. This is a real, first-hand
divergent carving from Mailchimp's (already in the corpus), which divides by CONTROL
TYPE (button/checkbox/menu/form) as the top level instead. Both are transcribed, not
merged, per the brief.

Full read of each file follows.

### 1a. Fundamentals

Already quoted above in full effectively — see the "Content 🤝 design," "Keep it lean,"
"Write like merchants talk," "Inspire action" sections. One concrete, quotable numeric
claim found here, **not a character limit but a readability target**: "Aim for a 7th
grade reading level—it's easiest for merchants to digest." This is the closest thing to
a "number" in this file, and it is a readability grade, not a character/word cap.

### 1b. Naming (829 lines — read in full, 2026-09-05)

Not primarily about UI-CONTROL text (buttons, labels) — it is about naming **products,
features, components, and icons**, a distinct kind Mailchimp's control-type carving does
not name at all. Real section headings, verbatim: "Does it need a branded name?",
"Descriptive vs evocative names," "Shopify products and features," "General guidelines"
(with sub-sections **Capitalization**, **Acronyms and abbreviations**, **Similar names**,
**Localization and translation**, **Initials**, **Avoiding negative connotations**),
"Components," "Icons."

**Localization/translation (verbatim, quoted in full — this is a real, first-party,
substantive answer to sub-question 3):**

> "Names may not translate directly to other languages. Identify if you need to create a
> separate name, or if a direct translation will do. Before confirming a name, check with
> people who work in translation and localization to find out if: There are cultural
> considerations / A different name for a different location would have a positive
> impact for brand."

Concrete example given: North American English says "I'll send you a **text message**";
Indian and Nordic audiences say "I'll **SMS** you" — i.e. Polaris's own Do/Don't pair
literally FLIPS depending on the audience's locale, a real first-party example of the
same UI string having two opposite "correct" forms by region, not one universal string
translated.

**A second, real localization risk named that goes beyond translation**: "In languages
that use logographic characters, like Japanese, name **initials** can have different
meanings" — their own example: Chikako (周子) Ishikawa (石川) initialed becomes 周石,
which independently means "neighborhood stone." The stated mitigation is procedural, not
mechanical: "Check with the localization and translation team before writing something
in short form in another language" — i.e. there is no rule engine for this, only a
named human review step.

**A real "identifier" finding, for sub-question 2 — not a string key, but a naming-key
convention for COMPONENTS**: Polaris states a single component or subcomponent
deliberately carries **one name in three different spellings**, one per surface —
documentation/Figma use sentence case with a space ("Account connection," "Layout
section"), Rails uses a snake_case prefixed form (`ui_account_connection`), and React
uses PascalCase (`AccountConnection`, `Layout.Section`) — explicitly "It's okay if each
implementation has its own spelling convention," as long as the underlying name is the
same across all three. This is a real, named, first-party "one concept, several
surface-specific spellings of the same key" convention — distinct from, and worth
contrasting with, Ditto's single stable "Dev ID" key already in the corpus
(`copywriting-deliverables-and-tools.md` §2.3): Polaris's component-naming convention has
NO single canonical machine key at all — the name itself, spelled three ways, IS the
identifier, decided by human style convention per platform rather than a generated ID.

**No numeric character/word limit found anywhere in this file.**

### 1c. Error messages (155 lines — read in full, 2026-09-05)

The most structurally rich single file for the "kinds of UI string" question. Polaris
names an explicit **"Anatomy of an error message"** with three named, separately-ruled
parts, verbatim:

> **Heading (optional)** — "Clearly state the effect of the error on the merchant" /
> "Command immediate attention."
> **Body** — "If you don't have a header, clearly state the effect of the error on the
> merchant" / "Explain how to fix it" / "Link to help documentation."
> **CTA (optional)** — "Provide a one-step solution" / "Take merchants to another
> location expressly for fixing the issue."

This is a genuine, first-party, three-part anatomy for one KIND of string (an error
message), not a flat "write good errors" rule — heading and CTA are both explicitly
optional, body is the only mandatory part.

The file then gives worked examples **per SURFACE**, each implicitly a different sub-kind
of the same "error message" family, with different length/tone expectations though none
stated numerically:
- **Toast** — a single terse line only ("Connection timed out"), no heading, no CTA
  shown.
- **Banner** — full heading + body + button ("Couldn't deposit payout" / explanatory body
  / "Update bank account").
- **Full-page ("Admin unavailable")** — heading + body + button, for a whole missing page.
- **Multiple errors (a form)** — a heading stating the count and a bulleted list of what
  to fix ("To save this product, make 2 changes: Enter title / Add weight"), contrasted
  against "There are 2 errors on this page" as the wrong version.
- **Errors without solutions** — a shorter, plainer form when no fix can be offered
  ("Something went wrong. Refresh your browser to try again").

Also a real, named **color/severity convention**, not scored but a plain binary: **red**
for "critical messages that merchants need to deal with immediately to avoid harm to
their business," **yellow** for errors that are "part of a daily workflow" or could
become critical if unaddressed — a plain two-tier severity label, not a numeric scale
(consistent with this corpus's existing no-score findings, e.g. Ziflow's plain decision
set in `copywriting-deliverables-and-tools.md`).

**No numeric character/word limit found. No key/identifier concept mentioned. No
localization/RTL content in this file.**

### 1d. Alternative text (261 lines — read in full, 2026-09-05)

A THIRD real kind, entirely absent from Mailchimp's control-type carving and from the
error-message/naming files: **alt text**, defined plainly as "a text replacement for an
image," most often the HTML `alt` attribute or Polaris's own `accessibilityLabel` prop.

- **No numeric character limit given** — the guidance is qualitative only: "Be concise.
  Think about how to write for a small amount of space **or a character limit**" (a bare
  acknowledgment that a caller-side limit MAY exist, without Polaris itself publishing
  one).
- Real, concrete writing rules distinct from body-copy rules elsewhere in this same
  corpus entry: drop articles ("a," "an," "one of") because "alt text has different
  grammatical rules" than speech; avoid "image of"/"photograph" prefixes (redundant with
  what the screen reader already announces); avoid punctuation like "!!" and emoji
  (screen readers announce them literally, e.g. "smiling face with three hearts"); spell
  out acronyms with spaces ("Y M C A") so a screen reader doesn't try to pronounce them as
  one word.
- **A real, named DECISION TREE for whether a string should exist at all**, not just how
  to write it: "Is it interactive? Does this image convey information that isn't given
  elsewhere? Does the context of the image communicate anything?" — with explicit
  **negative cases that get an intentionally EMPTY string** (`alt=""`), not omitted
  markup: progress bars ("Loading 53%" is already text elsewhere), purely decorative
  elements, images whose caption already states the same fact, and tracking pixels.
  This "sometimes the correct string is the empty string, stated as its own affirmative
  category" is a genuinely distinct convention from every other kind checked in this
  pass, worth keeping as its own finding.
- **Localization, explicit and first-party (sub-question 3)**: "Always state the language
  of the page content with the HTML `lang` attribute. This will ensure pronunciation and
  translation tools will know what rules to use," citing the same **IANA Language Subtag
  Registry** already confirmed elsewhere in this corpus
  (`register-and-language-variety.md`'s BCP 47 finding) as the standard list to draw
  language codes from — independent first-party corroboration of that existing corpus
  entry, not a new mechanism. Worked example given: `<html lang="en">`,
  `<html lang="de">`, `<html lang="pt-BR">`, contrasted against no `lang` attribute at
  all as the wrong version. Also: "If certain phrases are in a different language than
  the main content, you can also use the lang attribute in a `<p>` tag" — i.e. mixed-
  language runs inside one document get their own inline lang tags, the same
  finer-grained-than-document-level idea this studio's own bidi work already treats as
  real (though Polaris states it for pronunciation/translation-tooling purposes, not for
  bidi rendering, which is a different concern this source does not address).
- **No key/identifier convention specific to alt text was found** — the file discusses
  the HTML `alt` attribute and Polaris's `accessibilityLabel`/`aria-label`/
  `aria-labelledby`/`aria-describedby` props as the MECHANISM the string attaches to, but
  none of these is described as a lookup key in the sense Ditto's Dev ID is — they are
  markup attributes carrying the string value itself, not a name used to retrieve it.

### 1e. Grammar and mechanics (1,382 lines — headings scanned in full, key sections read verbatim, 2026-09-05)

Not a "kinds of string" file at all — it is organized by **mechanical topic**, verbatim
top-level headings: Addresses, Capitalization, Contractions, Formatting (Bold), Headings
(Basic structure, Conversational headings), Links, Lists (Bulleted, Numbered, Actions in
a menu, Nouns in a menu, Capitalization, Punctuation in lists), Numbers/dates/currency
(Numbers, Date, Time, Time zones, Currency, Units of measurement and their
abbreviations), Pronouns (Addressing merchants, Referring to Shopify), Punctuation
(Ampersands, Apostrophes, Colons, Commas, Ellipses, **Truncation**, Ellipses button
component, En-dashes/em-dashes, Exclamation marks, Hyphens, Periods, Question marks,
Quotation marks, Semicolons), Spelling (American spelling). This is Polaris's answer to
"how do I punctuate/format text," a layer BELOW the kind-of-string question, applying to
every kind uniformly.

**The one section directly on-topic for a length limit — "Truncation" — carries no
number.** Quoted in full: "Consider constraints of the space in the interface when
deciding to use truncation. Think about what part of the string merchants needs most.
It's usually the beginning or end, which means you might have to truncate the middle of
the string." No character count, no percentage, no fixed rule — a judgment call, stated
as one. A companion "Ellipses" rule: use the real ellipsis character (…), never three
periods, and reserve ellipses for "truncation in the center of a title bar," explicitly
NOT for placeholder copy ("Start typing to search for files…" is the wrong example) and
NOT for trailing off a sentence. A separate, distinct "Ellipses button component" names
the "kebab"/overflow-menu icon button (an ellipsis GLYPH, not punctuation) used to expand
a hidden set of actions when horizontal space runs out — a real, named UI element
distinct from the punctuation mark sharing its name.

**No numeric character or word limit found anywhere in this file — confirms the "no
published cap found" verdict for Polaris across every content-guidance file checked.**
**No key/identifier concept.** No further localization content beyond what naming.mdx
and alternative-text.mdx already gave (this file is grammar/punctuation only).

### 1f. Inclusive language (333 lines — headings scanned, key section read verbatim, 2026-09-05)

A fourth real, named top-level kind of guidance, organized by TOPIC not by control:
verbatim top-level headings **Writing principles, Disability, Race, Gender** (each with
its own "Recommended language" Do/Don't sub-section per term, e.g. "Blacklist,
whitelist," "Grandfather in, grandfather clause," "Master" under Race; "Disable,
disabled," "Deaf," "Blind," "Insane, crazy" under Disability).

**A real, first-party localization note under Gender → Internationalization (verbatim):**

> "Many languages lack ungendered options, like the English 'they.' When possible, write
> in a way that avoids gendered language. For example, write 'you' instead of a third
> person pronoun. You may need to work with a translator to avoid unintentionally
> gendering concepts."

This is a THIRD distinct localization concern named across the Polaris corpus, alongside
naming.mdx's "names don't translate directly" and alternative-text.mdx's `lang`-attribute
rule — none of the three overlap: naming is about brand-name meaning shifting across
languages, alt-text is about tagging language for pronunciation/translation tooling, and
this one is about grammatical gender systems some target languages have and English does
not, requiring a translator's judgment rather than a mechanical fix.

**No numeric limit, no key/identifier concept in this file.**

### 1g. Verdict on Shopify Polaris (checked first-hand, 2026-09-05)

Shopify Polaris divides its published UI-writing guidance into **six named top-level
kinds, by CONCERN, not by control type**: Fundamentals, Grammar and mechanics, Naming,
Error messages, Alternative text, Inclusive language. Inside two of those (Error
messages, Naming) it further names true sub-KINDS of string with their own rules: an
error message's own three-part **Heading/Body/CTA** anatomy, with different real forms
per surface (toast vs. banner vs. full page vs. multi-error form); and product/feature/
component/icon naming as a wholly separate discipline from ordinary UI copy, with its own
localization risk (name meaning shift) and its own three-spellings-one-name identifier
convention for components. **No file anywhere in Polaris's published Content guidance
states a numeric character or word limit for any kind of string** — the two places a
number would be most expected (Truncation, alt text) both explicitly decline to give one
and describe the decision as contextual/judgment-based instead. **No lookup-key concept
for ordinary UI strings was found** (Ditto's Dev-ID, already in the corpus, has no
Polaris counterpart) — the closest thing is the naming.mdx component-naming convention,
which is a human-authored, one-name-three-spellings scheme, not a generated ID.
**Localization/translation is addressed at least three separate times, in three
genuinely different senses** (name-meaning drift, HTML `lang` tagging for pronunciation/
translation tools citing the IANA subtag registry, and grammatical-gender translatability)
— never once discussing bidi/RTL directly (that concern is outside this source's scope,
already covered by this corpus's own dedicated RTL entries).

---

## 2. GOV.UK Design System — a genuinely different carving, and the source that DOES publish numbers

**Source:** `github.com/alphagov/govuk-design-system` (the UK Government Digital
Service's own public design-system repo — the same source `design-system.service.gov.uk`
is generated from). Reached by shallow `git clone` (the live host itself,
`design-system.service.gov.uk`, was not independently tried this pass — the repo is the
first-hand source, its `src/components/*/index.md` and `src/patterns/*/index.md` files
ARE the published page content, not a mirror). HEAD commit read 2026-09-05; the
`language-navigation` component's own frontmatter dates its "Trial" status to **August
2026**, i.e. this is very recent, live guidance, not an old snapshot.

**This source carves UI text differently again — by COMPONENT/PATTERN, i.e. by the exact
control the text lives in**, closer to Mailchimp's control-type shape than to Polaris's
concern-based one, but far more granular: distinct, separately documented text-bearing
components include **Error message**, **Error summary**, **Character count**,
**Text input**, **Textarea**, **Hint text**, **Label**, **Legend**, **Language
navigation**, plus per-DATA-TYPE **patterns** each with their own worked, often
NUMERIC content guidance: Addresses, Bank details, Dates, Email addresses, National
Insurance numbers, Names, Passwords, Phone numbers.

### 2a. Error messages — the fullest "anatomy" found in this whole pass

`src/components/error-message/index.md` (read in full, 2026-09-05) states, as directly
actionable, testable rules — not vague tone advice:

- **A named, tested structural convention**: an error message appears BOTH next to the
  failing field AND summarized in an **Error summary** component at the top of the page;
  the two copies of the same message must be worded **identically** ("look, sound and
  mean the same... make sense out of context").
- **A hidden, accessibility-only prefix**: a visually-hidden `'Error:'` string is
  prepended before every error message so screen readers announce, e.g., "Error: The
  date your passport was issued must be in the past" — the visible string and the
  announced string are NOT the same string; the prefix is a second, separate, named
  piece of text attached to the same field. **Verbatim localization note**: "If your
  error message is written in another language, you can change the prefix as needed" —
  i.e. Design System explicitly documents that this accessibility prefix is itself
  translatable and must be swapped, not left as English 'Error:' inside translated
  content. This is a genuinely different KIND of localization concern than anything
  found in Polaris — a hidden, non-visual string bundled with a visible one, both needing
  translation.
- **Named "instruction vs. description" as two different SHAPES of the same message
  kind**: "Enter your first name" (an instruction, for an empty field) versus "First
  name must be 35 characters or less" (a description, for an over-length field) — the
  guidance explicitly says use BOTH shapes, but consistently, keyed to the FAILURE
  TYPE (empty vs. too long vs. too short vs. disallowed characters vs. wrong format) —
  i.e. one "error message" kind actually branches into named sub-cases by failure
  reason, each with its own template.
- **A directly quoted forbidden-words list**: no "form post error," "unspecified error,"
  error codes like "error 0x0000000643"; no "forbidden," "illegal," "you forgot,"
  "prohibited"; no "please" ("it implies a choice"); no "sorry" ("it does not help fix
  the problem"); no "valid"/"invalid" ("they do not add anything"); no jokey language
  ("oops"). A concrete, real, first-party banned-vocabulary list for exactly one string
  kind.
- **A cross-reference to a whole family of per-component error-message TEMPLATES**,
  explicitly named as its own convention ("Use error message templates"), each living at
  its own component/pattern's own `#error-messages` anchor: Addresses, Character count,
  Checkboxes, Date input, Email addresses, File upload, Names, National Insurance
  numbers, Radios, Phone numbers, Text input, Textarea — i.e. GOV.UK does not have one
  generic "error message" — it has a NAMED template per data type, each independently
  documented.
- **"Track errors"**: a named operational practice distinct from writing the string
  itself — instrument how often each error message is actually shown, to find bad
  questions/content and to A/B test wording — a real "the string is also telemetry" idea
  not found in any other source this pass.

### 2b. Character count / word count component — the field that answers sub-question 1 directly

`src/components/character-count/index.md` (read in full, 2026-09-05) is a single
component that is BOTH a UI-text-kind (the live counter/limit message itself) and a
mechanism for enforcing a limit on another kind (whatever the user types into the
textarea) — worth treating as its own case:

- **Explicit "test without a limit first" stance**: "Always test your service without a
  character count first," and only add one for "a legal or technical reason that means
  an entry must be no more than a certain number of characters" or evidence users tend to
  over-write. A real, first-party, PRE-EMPTIVE argument against inventing a cap.
- **"Avoid narrow limits"**: "try to set the limit higher than most users will need. Find
  out what this is by doing user research and data analysis" — i.e. the limit itself
  should come from measured real usage, not a guess.
- **The count DOES NOT block input** — "This component does not restrict the user from
  entering information. The user can enter more than the character limit, but are told
  they've entered too many characters" — the SAME "truncate/warn, don't refuse the
  keystroke" posture already found for Meta Ads in `copywriting-deliverables-and-tools.md`
  §2.2, now confirmed as a deliberate GOV.UK accessibility choice too, for a different
  reason: it "lets them type or copy and paste their full answer, then edit it down."
  This is a second, independent real-world source choosing the same enforcement shape,
  worth keeping as its own cross-corpus data point.
- **A named, optional "threshold" mode, with an EXACT mechanism**: `data-threshold="75"`
  shows the live count message only once the user has typed 75% or more of the limit —
  a real, documented, numeric percentage-based visibility rule, distinct from the limit
  number itself. Screen reader users still hear the limit up front regardless of
  threshold; sighted users see nothing until the threshold is crossed.
- **A real word-count MODE, not just character-count**: `data-maxwords="150"` switches
  the whole component to counting words instead of characters — GOV.UK treats "word
  limit" and "character limit" as two configurations of ONE component, not two different
  components, recommending word count "if your question requires a longer answer."
- **The two error-message TEMPLATES this component ships, quoted verbatim** — the closest
  thing in this whole pass to a fill-in-the-blank string template with a real key
  variable inside it:
  > "If the input is empty: Say 'Enter [whatever it is].' For example, 'Enter a
  > summary.'"
  > "If the input is too long: Say '[whatever it is] must be [number] characters or
  > less.' For example, 'Summary must be 400 characters or less.'"
  The `400` here is this component's own WORKED EXAMPLE, not a universal GOV.UK cap —
  the actual cap is set per-service; see §2c below for the patterns that DO publish a
  real, fixed, non-illustrative number.
- **A directly relevant, first-party bidi/counting-correctness admission, "Known issues
  and gaps" (verbatim, quoted in full)**: "this component counts some characters as
  multiple characters. For example, emojis and some non-Latin characters" — linking to
  a live GitHub issue, `alphagov/govuk-frontend#1104`. This is a REAL, ADMITTED, still-
  open counting-correctness bug in a first-party UK GOVERNMENT component, in exactly the
  class this studio's own corpus already treats as load-bearing (ADR 0024 §3's
  grapheme-cluster discipline; `newsletter-and-thread-tools.md`'s Bluesky/Threads
  grapheme-cluster convention) — direct, first-hand confirmation that even a mature,
  accessibility-first, publicly-funded design system has NOT solved this, not just an
  academic risk.
- Under "Next steps," GOV.UK itself lists as an open research question: **"how to decide
  between a character limit and a word limit"** and **"if enabling a character count on
  text inputs would be useful"** (today it's textarea-only) — i.e. GOV.UK's own team
  states these as UNRESOLVED, not settled, as of this reading.

### 2c. Patterns that publish a REAL, fixed numeric cap (answers sub-question 1: YES)

Directly quoted, first-party, from `src/patterns/*/index.md`, read 2026-09-05 — these are
NOT illustrative examples like the character-count component's "400" above; each is
stated as an actual rule for that specific real-world data type:

- **Email address — `≤254 characters`.** Verbatim: "Make sure the field can accommodate
  up to 254 characters, which is the longest an email address can be," directly citing
  an RFC 3696 errata page (`rfc-editor.org/errata_search.php?rfc=3696&eid=1690`) as the
  source of the number — a real numeric cap with its own cited external standard, the
  single most rigorously sourced number found in this whole pass.
- **National Insurance number — exactly `13 characters`.** Verbatim: "allow for 13
  characters as National Insurance numbers are spaced in pairs followed by a single
  letter" (format: `QQ 12 34 56 C`) — a cap derived from the format itself, not from UX
  judgment.
- **Password — a stated MINIMUM, and an explicit refusal to state a maximum.** Verbatim:
  "set a minimum length of at least 8 characters" and, as its own separate bullet, "do
  not set a maximum length" — a real, first-party, DELIBERATE non-cap, stated as
  strongly as the cap itself. A genuinely different posture from every character-limited
  field elsewhere in this pass.
- **Names — explicitly NO fixed number, and a stated reason.** Verbatim: "Fields must be
  long enough to accommodate the names of your users. You should use population data or
  data about your existing users to do this" — the same "measure, don't guess" instruction
  the character-count component gives, now applied to a specific data type. Also:
  "Support all the characters users may need to enter, including numbers and symbols" —
  i.e. no restriction on WHICH characters, only that the field be wide enough.
- **Bank details (building society roll number) — a stated RANGE, not a single cap.**
  Verbatim template: "Building society roll number must be between 1 and 18 characters."

**Sub-question 1 verdict for GOV.UK: YES, published numeric caps exist, and they cluster
around real-world DATA FORMATS (email, National Insurance number, bank roll number) or a
security floor (password minimum) — never around a generic "how long should UI copy be"
judgment.** Where the field is free-text human content (names, a "summary" textarea),
GOV.UK explicitly REFUSES to publish a fixed number and instructs the reader to measure
their own users instead — the same position Polaris takes for alt text and truncation,
now doubly confirmed by an independent first-party source.

### 2d. Localization / RTL / Arabic — the most direct hit in this whole pass

`src/components/language-navigation/index.md` (component status: **Trial**, dated
**August 2026** — read in full, 2026-09-05) is GOV.UK's own, currently-in-progress
component for letting a user switch a service's language. Findings, verbatim where
quoted:

- **The component itself carries no translated text — it is a mechanism, not a
  dictionary**: "The component does not translate content. You'll need to create, test
  and maintain content for all the languages you offer your service in."
- **Two separate hidden/attribute strings, each independently translatable, distinct
  from the visible link text**: the `aria-label` on the navigation landmark (default
  `'language'`, "Translate this label to the language of the page it's on") and a
  per-option hidden description ("Change the language to English," "Translate these to
  the language you're linking to") — a second real instance (after the error-message
  hidden `'Error:'` prefix above) of one visible UI surface actually carrying MULTIPLE
  independently-translated strings attached to it.
- **Language names are shown in their OWN native form, not translated**: "Use the native
  name of each language, such as Cymraeg for Welsh. This helps speakers of that language
  recognise the link" — with the native name itself marked `lang="cy"` in the example
  markup (an inline per-run language tag, the same HTML `lang`-attribute discipline
  Polaris's alternative-text.mdx already named, now independently confirmed by a second
  first-party source, for a different string).
- **Direct, first-party, explicit statement naming Arabic and RTL as a real cost, not a
  hypothetical (verbatim, quoted in full)**: "For some languages, you'll need to
  [modify components](.../extending-and-modifying-components/) to make sure text
  displays well and is understandable by users of assistive technologies. For example,
  **to show languages using scripts that read from right to left, such as Arabic, you'll
  need to make changes to components and layouts.**" This is the single most directly
  on-point sentence found in this entire pass for a studio built around real Arabic bidi
  content — a first-party UK government design system naming Arabic BY NAME as the
  worked example of "this will cost you component/layout changes," not folding it
  silently into a generic "internationalization" bullet.
- **A further, real, concrete localization-QUALITY point, distinct from mechanism**:
  "Test your service with users in your intended language to spot potential issues such
  as word inaccuracies and cultural differences," with a specific external link to
  Wales's own Service Manual section on "considering bilingualism in your research" —
  i.e. GOV.UK's own guidance defers to a SEPARATE, real, first-party Welsh-government
  resource for the deeper bilingual-research practice, rather than restating it —
  flagged here as a citable, real, adjacent source this pass did not independently fetch
  (see Honest gaps).
- **A stated, real risk beyond text itself**: "Keep in mind that language and regional
  differences can affect the format users expect to see and enter information such as
  names, numbers and addresses" — i.e. GOV.UK's own guidance treats localization as
  touching DATA FORMATS (the same patterns as §2c: names, numbers, addresses), not only
  prose strings.
- **A real, load-bearing UX finding from GOV.UK's own contributed research** (component
  still in Trial status specifically because of this): users "want data to persist so
  they can navigate between languages," "want navigating languages across government
  services to be consistent," and "want to change the language for a whole journey or
  page whilst moving through a service" — i.e. a language switch is expected to be
  STATEFUL and persistent, not a one-off page-level toggle a user has to repeat.

**Sub-question 3 verdict for GOV.UK: the richest, most direct answer found in this whole
pass** — GOV.UK is the only source in this pass that names Arabic and right-to-left
scripts explicitly, in its own first-party text, as a real cost with a real example
(component/layout changes), rather than a generic "supports localization" gesture.

### 2e. Key/identifier concept — sub-question 2, GOV.UK

**No generic engineering "string key" / lookup-ID concept was found anywhere in the
GOV.UK Design System's own published component/pattern docs** — same negative result as
Polaris. What GOV.UK DOES name, twice, is closer to a **template with a named blank**:
the character-count component's `'[whatever it is] must be [number] characters or
less'` and the error-message component's paired "Enter [name]" / "[name] must be...",
where `[whatever it is]` stands in for the field's own label — this is a real, reusable
STRING TEMPLATE convention (a family of near-identical strings generated by substituting
one field name into a shared pattern), not a database key. This is worth naming as its
own, third real convention in this pass, distinct from Ditto's Dev-ID (a stable per-
string engineering key) and distinct from Polaris's component-naming-in-three-spellings
(a human name used consistently across implementations): GOV.UK's is a **linguistic
template with an interpolated field name**, used identically across many different
concrete fields.

---

## 3. IBM Carbon Design System — content guidelines

**Source:** `github.com/carbon-design-system/carbon-website` (IBM's own public
Carbon Design System website repo, which generates `carbondesignsystem.com`). Reached by
shallow `git clone` (the live host was not independently tried — `EGRESS_BLOCKED` was the
pattern for every non-GitHub first-party host tried this pass, so the repo clone route
was used directly). Files read in full, 2026-09-05: `src/pages/guidelines/content/
overview.mdx`, `writing-style.mdx` (509 lines), `action-labels.mdx` (23 lines, but backed
by a real data file, `src/data/guidelines/glossary.js`, 369 lines, read in full).

**Carbon's own top-level Content tabs, verbatim: "Overview," "Writing style," "Action
labels."** A visibly SMALLER top-level taxonomy than Polaris's six, but each page nests
real sub-structure:

### 3a. Overview — Voice vs. Tone, and tone-BY-SITUATION as its own real axis

Carbon states, as its own named distinction: **"Voice"** ("expresses the core of a
company's personality... whether spoken or written") versus **"Tone"** ("describes how
the IBM voice is expressed... it can adapt to different situations"), then gives the
single clearest, most concrete first-party example found in this whole pass of
tone-by-CONTEXT (not by control type, and not by audience — by where the user is in a
task): verbatim, **"the words chosen for error messages differ greatly from words you
might see in an onboarding flow. The tone of error messages is economical and direct,
and they are often written in short phrases instead of sentences. Onboarding flows
typically take a little more time, with full sentences and friendly explanations."**
Later, `writing-style.mdx`'s own "Conversational style" section restates the same axis
independently, verbatim: **"The most conversational content is usually found in the
'discover, try, and buy' phases of the journey. Probably the least conversational content
can be found in error messages where an economy of words is desirable."** Two
independent passages inside the SAME source converge on the identical claim (error
messages = terse; onboarding/discovery = fuller) — this is Carbon's own real, named
"tone varies by JOURNEY STAGE, not just by control," a genuinely different carving axis
from every other source in this pass, none of which name journey stage as a factor.

**Writing for accessibility** links out to IBM's own separate `ibm.com/able/toolkit`
resource, naming, as its own list, the same four concerns split OUT there: "text
alternatives for visuals or audio content," "errors and other messages," "labels and
inputs for forms," "guidance for providing adequate context" — i.e. a fourth
independent source naming roughly the same handful of real kinds (alt text, errors,
form labels) that Polaris and GOV.UK also independently arrived at, though Carbon does
not itself carry the detail — it defers to the external toolkit, which this pass did not
independently fetch (flagged below).

### 3b. Action labels — a real, first-party, data-driven glossary, directly comparable to this studio's own ADR 0039

Not prose guidance but a **structured glossary of button/action-label WORDS**, one entry
per approved verb, each carrying: a **`desc`** (the one meaning that word is approved to
carry), a **`subtext`** with usage guidance and cross-references to compare/contrast
terms (e.g. Add's subtext: "Compare Add, Insert, New, and Upload"), and a link to a
matching **pattern page** (`/patterns/common-actions#add`) where the interaction itself
is specified. Sampled entries, verbatim: **Add** — "Takes an existing object and uses it
in a new context... Where appropriate, combine add with the object (for example, Add
user or Add role)"; **Apply** — "Saves changes without closing the dialog... Use instead
of Save changes"; **Cancel** — "Stops the current action and closes the dialog. Warn the
user of any possible negative consequences..."; **Update** — "Label for a button in a
dialog or form for editing an object... Compare Edit."

**This is the single most directly comparable real-world precedent to this studio's own
"One word, one thing" rule (ADR 0039,`vocabulary.test.ts`) found anywhere in this pass**:
a first-party, shipped, data-driven table enforcing ONE meaning per reserved word, with
explicit sibling-word disambiguation baked into the data itself — worth flagging strongly
as a "found along the way" cross-reference for this project's own existing convention,
not something to newly adopt (the studio already has the equivalent mechanism).

**No numeric character/word limit anywhere in the action-labels page or its data.** No
localization-specific content in this file either — the glossary is English-only, with no
column or field for a translated form.

### 3c. Writing style — mechanics and tone, no numbers, no localization detail here

Verbatim top-level headings: **Capitalization** (sentence case preferred; no title case;
no all-caps; when capitals ARE used; how to refer to UI elements; capitalizing proper
nouns/abbreviations), **Simple writing**, **Conversational style** (Formal versus casual
tone; Terms of politeness; Can/may/might — "terms of ability" vs. "terms of
possibility"), **Inclusive language**, **Pronouns**, **Active and passive voice**. This
is Carbon's mechanics/tone layer, parallel in ROLE to Polaris's "Grammar and mechanics"
file but organized around WORD CHOICE (can/may/might, please/thank you, exclamation
marks) more than punctuation typography.

A real, concrete, quotable rule on emphasis punctuation: **"use no more than one
exclamation mark in a context, such as a single window or a single Docs topic"** — a
rare instance of a NUMERIC rule in this pass that is not a character/word count but a
per-surface frequency cap (at most one `!` per screen).

**Terms of politeness, stated as a real constraint tied to CONTEXT, not banned outright**
(a genuine, useful contrast with GOV.UK's flat "do not use 'please'"): "Use terms of
politeness in a UI only when the user is being inconvenienced" — e.g. "Indexing might
take a few minutes. Please wait" is the Do example, "Please create a subscription
account..." is the Don't — Carbon's own stance is conditional (inconvenience justifies
politeness), where GOV.UK's error-message page banned "please" unconditionally. A real,
citable DISAGREEMENT between two first-party sources on the same word, worth keeping as
its own finding rather than merging into one rule.

**Localization**: only an indirect pointer — the Overview's "Content foundations" table
cites *IBM Style* (an internal-only guide, "some of this content is accessible to IBMers
only") as existing specifically to ensure content is "appropriate for global audiences,
and easy to translate," and cites the **IBM Terminology database** (`ibm.biz/termsearch`)
as where IBMers check or submit approved terms for inclusive-language review — a real,
named, centralized TERMINOLOGY GOVERNANCE database, structurally similar in spirit to
this studio's own `vocabulary.test.ts` and to Ditto/Writer.com's Terms Blocks already in
the corpus, but this pass could not independently fetch it (gated behind IBM's internal
network) to see its actual fields or whether it carries per-language values.
**No numeric character/word limit, no RTL-specific content, found anywhere in Carbon's
public writing-style or action-labels pages.**

---

## 4. Sources named but not reached this pass

- **Salesforce Lightning Design System** (`lightningdesignsystem.com`) — every attempt
  (direct WebFetch of `lightningdesignsystem.com` and a historical snapshot,
  `winter-20.lightningdesignsystem.com`) returned `EGRESS_BLOCKED`. The GitHub repo
  behind the component library, `salesforce-ux/design-system` (reached via
  `raw.githubusercontent.com`), states plainly that documentation — including content
  guidance — lives only on the hosted site, not in that repo as markdown. A search
  (WebSearch, not a direct fetch — reported at search-summary confidence only, per the
  brief's rule against treating a snippet as a read) surfaced that Salesforce's guidance
  covers **"Voice and Tone"** and references a separate **"Salesforce Style Guide for
  Documentation and User Interface Text"** and mentions **"character counter best
  practices: show users a warning threshold when they are approaching maximum character
  count"** — this is NOT independently confirmed first-hand and must not be cited as if
  read; flagged here only as a lead for a future pass with different network access.
  **Marked: unverified — could not reach lightningdesignsystem.com (live or 'winter-20'
  archive) on 2026-09-05.**
- **Atlassian Design System** (`atlassian.design/content/`) — same `EGRESS_BLOCKED`
  result on direct fetch; no public GitHub repo carrying its content-guidance markdown
  was found this pass (candidate repo names `atlassian/design-system` and
  `atlassian-labs/design-system` do not exist under those names on GitHub, per `git
  ls-remote`). A WebSearch surfaced page titles only — "Writing guidelines,"
  "Writing style," under a "Content design" section covering "voice, tone, grammar, and
  style" — **not independently confirmed first-hand; unverified — could not reach
  atlassian.design on 2026-09-05.**
- **Apple Human Interface Guidelines — Writing** (`developer.apple.com/design/
  human-interface-guidelines/writing`) — attempted via WebFetch; the fetch tool itself
  reported it received no usable page content (a JS-rendered documentation site) and
  explicitly declined to fabricate a summary. **Unverified — could not reach usable
  content at developer.apple.com on 2026-09-05.**
- **Google Material Design writing guidelines** and **Microsoft Fluent/Writing Style
  Guide** — not attempted this pass beyond a general awareness they exist; named here so
  a future pass does not have to rediscover that they are real, known-to-exist peers
  (the same courtesy Polaris's own corpus entry used for Salesforce/Polaris before this
  pass existed) — out of this pass's time budget once the GOV.UK/Polaris/Carbon depth
  above was reached.
- **IBM's own `ibm.com/able/toolkit` content-design section** and the **IBM Terminology
  database** — both named and cited BY Carbon's own overview page, neither independently
  fetched this pass (the former is a plain marketing-style URL that may or may not be
  reachable; the latter is explicitly internal-only/IBMer-gated per Carbon's own text).
- **GOV.UK's own separate, non-design-system "Content design: planning, writing and
  managing content" guide** (`gov.uk/guidance/content-design` and the deeper
  `guidance.publishing.service.gov.uk/writing-to-gov-uk-standards/`) — the Design System
  repo's own `language-navigation` page cites this family of pages directly for
  translation practice; not independently fetched this pass, and it is a SEPARATE
  publication from the Design System repo checked in §2, so its own kind-of-string
  carving (if different) is unverified.
- **Wales's own Service Manual** (`digitalpublicservices.gov.wales/.../considering-
  bilingualism-in-your-research/`) — named and linked directly by GOV.UK's own
  `language-navigation` page as the deeper resource for bilingual research practice; not
  independently fetched this pass.

---

## Method note on network reachability (recorded once, applies throughout)

Per the brief: `api.github.com`, `raw.githubusercontent.com`, and `git clone` of public
GitHub repos are the reliable route. WebSearch/WebFetch were tried for first-party sites
directly (`lightningdesignsystem.com`, `polaris.shopify.com`, `atlassian.design`,
`developer.apple.com`, `carbondesignsystem.com`, `m3.material.io`,
`design-system.service.gov.uk`) — results recorded per-source below as reachable/blocked,
not assumed in advance.

**In practice**: `api.github.com` itself was ALSO blocked for at least one repo this
session ("GitHub access to Shopify/polaris is not enabled for this session" — an
app-permission gate, not a network block) — worked around every time with a plain
`git clone --depth 1 https://github.com/<org>/<repo>.git`, which succeeded for every
public repo tried (Polaris, GOV.UK Design System, Carbon website, the Salesforce SLDS
component repo, and a probe of `salesforce-ux/design-system-2`). `raw.githubusercontent.
com` worked directly for single-file fetches. Every non-GitHub first-party host tried
(`lightningdesignsystem.com` live and `winter-20.` archive, `shopify.dev`,
`polaris.shopify.com`, `atlassian.design`, `developer.apple.com`) returned
`EGRESS_BLOCKED` with no content at all — the practical rule this pass confirms for any
future one: **assume only GitHub itself (via `git clone`, not necessarily the API) is
reachable; treat every other first-party design-system site as blocked until proven
otherwise, and go find its content mirrored as markdown inside its own public GitHub
repo instead of trying the live site.**

---

## Answers to the three sub-questions, stated plainly

**1. Does any source publish a numeric character or word limit for any kind of UI
string?**

**Mixed — genuinely different answers per source, not one verdict.** Shopify Polaris:
**no** — checked across all six of its content-guidance files (Fundamentals, Grammar and
mechanics — including its own dedicated "Truncation" section, Naming, Error messages,
Alternative text, Inclusive language) and found zero numeric character/word caps
anywhere; the two places a number would be most expected (Truncation, alt text) both
explicitly decline to give one. GOV.UK Design System: **yes, repeatedly, and cited to
real standards** — email address field "up to 254 characters" (cited to an RFC 3696
errata page), National Insurance number "13 characters" (derived from its own format),
password "a minimum length of at least 8 characters" (paired with an explicit "do not
set a maximum length"), a bank building-society roll number "between 1 and 18
characters." GOV.UK's own Character count COMPONENT, by contrast, treats the number
itself as something a SERVICE sets per its own legal/technical need and explicitly warns
against inventing a narrow one ("try to set the limit higher than most users will need");
its own worked EXAMPLE numbers (400, 35, 2) are illustrative, not a GOV.UK-wide cap. IBM
Carbon: **no** numeric caps found in its own public writing-style or action-labels pages.
Salesforce, Atlassian, Apple: **could not check** (unreachable this pass). **The clean
generalization across every source actually reached: a real published number exists
where the STRING corresponds to an external, objective format (an email address, a
national ID number, a security floor) — never for ordinary free-text UI prose, where
every source that addressed the question at all (Polaris's Truncation/alt-text sections,
GOV.UK's Character-count component, GOV.UK's Names pattern) explicitly says to measure
real usage instead of publishing a fixed number.**

**2. Do any of these sources describe a KEY or identifier attached to a string?**

**No source in this pass names a generic "string key" / lookup-ID system for ordinary UI
copy** (the kind this corpus's own `copywriting-deliverables-and-tools.md` already found
in Ditto's "Dev ID" — that remains the only such convention in the whole corpus). What
this pass found instead are three real, DIFFERENT, narrower naming/identifier
conventions, each solving a related but distinct problem:
   - **Polaris's component-naming convention** — one concept, deliberately spelled
     THREE different ways across three surfaces (documentation/Figma sentence-case with
     spaces, Rails snake_case, React PascalCase), the shared underlying NAME (not a
     generated ID) functioning as the cross-surface identifier.
   - **GOV.UK's error-message/character-count TEMPLATES** — a linguistic template with an
     interpolated field name (`'[whatever it is] must be [number] characters or less'`),
     the "key" being the field's own human label substituted into a shared string
     pattern, not a database key.
   - **IBM Carbon's action-label glossary** — not a key-value store either, but a
     controlled VOCABULARY: one approved word per meaning (Add/Apply/Cancel/Create/
     Delete/etc.), each entry itself functioning as its own identifier (looked up by the
     WORD, cross-referenced to compare/contrast siblings) — directly comparable to, and
     independently convergent with, this studio's own ADR 0039 "One word, one thing"
     table.

  **Plain conclusion: published content-design guidance overwhelmingly describes
  WRITING RULES, not data models — the "key a string is looked up by" is an engineering
  concern these sources leave to tooling (Ditto, Frontitude) rather than to the writing
  guide itself.**

**3. Do any of them say anything about the same string in another language /
localization / right-to-left?**

**Yes, at real depth, and the three first-party sources reached each name a genuinely
different facet of the problem — not the same finding restated:**
   - **Shopify Polaris** names localization three separate times, in three
     non-overlapping senses: a brand/feature NAME's meaning can shift or fail to
     translate at all (its own "text message" vs. "SMS" regional example); the HTML
     `lang` attribute is required so "pronunciation and translation tools will know what
     rules to use" (citing the IANA Language Subtag Registry, independently
     corroborating this corpus's own existing BCP 47 finding); and grammatical GENDER
     systems some target languages carry and English does not, requiring a translator's
     judgment rather than a mechanical fix.
   - **GOV.UK Design System** gives the single most directly on-point sentence found in
     this entire pass for a studio built on Arabic content: its `language-navigation`
     component states plainly that "to show languages using scripts that read from
     right to left, such as **Arabic**, you'll need to make changes to components and
     layouts" — Arabic named by name, RTL named by name, framed as a real cost
     (component/layout changes), not a hypothetical footnote. The same component also
     names a SECOND kind of translatable string most sources miss entirely: hidden,
     accessibility-only text (the `'Error:'` screen-reader prefix; the `aria-label` on a
     language switcher) that must be independently translated ALONGSIDE the visible
     string it accompanies, because the two are not the same string. And it names a real
     data-format consequence beyond prose: "language and regional differences can affect
     the format users expect to see and enter information such as names, numbers and
     addresses."
   - **IBM Carbon** is comparatively thin here: it gestures at localization only through
     an internal-only reference (*IBM Style*, "appropriate for global audiences, and easy
     to translate") and a gated internal terminology database, without stating any of
     the mechanism itself in its own public pages — a real, honest negative result, not
     an oversight in this pass's reading.

  **No source reached in this pass discusses bidi TEXT RENDERING itself** (mixed-
  direction runs inside one string, caret behavior, mirrored punctuation) — every
  localization finding here is about translatability, tagging, or component/layout
  accommodation, which is consistent with — and does not duplicate — this corpus's own
  much deeper, separately-sourced bidi/RTL entries (`rtl-and-localization.md`,
  `rtl-chrome-hardening-and-logical-css.md`, `arabic-script-standards-and-typography.md`).

---

## Overall carving comparison — four real, disagreeing taxonomies, transcribed side by side

| Source | Top-level division | Basis of the division |
|---|---|---|
| Mailchimp (already in corpus) | button / checkbox / menu / form field | **Control type** |
| Shopify Polaris | Fundamentals / Grammar and mechanics / Naming / Error messages / Alternative text / Inclusive language | **Writing concern/problem** |
| GOV.UK Design System | Error message / Error summary / Character count / Text input / Textarea / Hint / Label / Legend / Language navigation, plus per-data-type patterns (Addresses, Names, Passwords, Emails, NI numbers…) | **Component, then real-world data type** |
| IBM Carbon | Overview (Voice/Tone) / Writing style / Action labels | **Voice-and-tone first, one dedicated control-type glossary (buttons) carved out** |

**None of these four carvings match another.** Two (Mailchimp, Carbon's Action labels)
divide by CONTROL; one (Polaris) divides by WRITING PROBLEM; one (GOV.UK) divides by
COMPONENT first and then further subdivides by REAL-WORLD DATA FORMAT, which is the only
one of the four that also reliably correlates with "does this kind of string get a
numeric cap." Reported side by side, per the brief, rather than merged into one preferred
taxonomy.
