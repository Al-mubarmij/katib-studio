# Newsletter and thread tools — what a writer plainly needs, per real dedicated tool

**Provenance:** the model that wrote this entry was not recorded — it predates the provenance rule (ADR 0159, 2026-09-03).

**Index summary (moved from INDEX.md on 2026-09-03):** per-format landscape for the studio's linked-repurposing feature (script → Newsletter / Thread, each format's instrument set declared as DATA, per owner ruling, register row 55). **Newsletter** (Substack, Ghost, Beehiiv, Mailchimp): metadata is SEVERAL distinct fields with distinct length norms, not one — subject line (~33–50 chars, mobile-truncated), preview text/preheader (~40–130 chars, a SEPARATE field that must ADD information rather than repeat the subject, with a real failure mode when left blank — the client shows a random body snippet instead), From name/address, brandable URL/slug, social-preview image, SEO title/description; checks include Mailchimp's live Subject Line Helper and a real but THIRD-PARTY spam-trigger-word/deliverability-score checker category (a scored-verdict shape ADR 0004 would need to re-translate, not adopt as-is); one-click unsubscribe is now a Gmail/Yahoo TECHNICAL requirement (Feb 2024, RFC 8058, 5,000+/day senders) layered on top of CAN-SPAM's own LEGAL floor (FTC: opt-out honored within 10 business days, not the "48 hours" one secondary source claims); no hard body-length limit exists, only the metadata fields carry real limits. **Thread** (Typefully, Hypefury, Buffer, Hootsuite, plus X/Threads/Bluesky/Mastodon/LinkedIn's own platform limits): the opposite shape — every POST is a hard, platform-enforced, PER-UNIT limit (X 280/25,000 Premium, Threads 500, Bluesky 300, Mastodon 500, LinkedIn 3,000-but-not-thread-native, using a swipeable-carousel format instead), checked live with a progress ring and blocking pre-publish validation; almost no metadata beyond per-image alt text (real, encouraged, confirmed NOT mandatory) and a numbering convention ("1/n" family, several real variants, typically applied AFTER drafting); Bluesky/Threads count by GRAPHEME CLUSTER ("what you see is what's counted") while X uses a different weighted method — flagged as directly relevant to this studio's own bidi/Arabic counting correctness, a bug class this project has already had to fix once for YouTube's own counts (ADR 0024 §3). No spam/quality-scoring instrument category exists anywhere in the thread-tool world, a genuine asymmetry with Newsletter's own real deliverability-checker category. Checked 2026-08-28.

**Date checked: 2026-08-28.** Web research (search-aggregated, converging across
independent sources, dated as checked). Reports the honest landscape per format — what
real dedicated tools ship, what platforms enforce, sourced — and does not map any of it
onto the studio's own code or data model; that mapping is the orchestrator's job.

## The question

The studio is adding linked repurposing — a script can beget a Newsletter or a Thread
document. The owner's ruling is that feature availability is per-format DATA: a
Newsletter must not inherit script-only instruments (Shorts derivation, video
packaging, spoken-time clocks), and each written format needs its own honestly-declared
instrument set. This pass surveys, for each format, what the real dedicated writing
environments actually provide: composition features, checks/warnings, metadata fields,
preview forms, export/send shapes, length/format constraints, and what the platforms
themselves enforce that a writing tool has to surface.

---

## Format 1 — Newsletter

Tools checked: **Substack**, **Ghost**, **Beehiiv**, **Mailchimp** (as the dedicated
email-composition/send layer many newsletter workflows still route through even outside
Substack/Ghost/Beehiiv's own send infrastructure).

### Composition features

- **Substack** (substack.com's own features page, on.substack.com's changelog, fetched/
  search-checked 2026-08-28): a rich text editor (confirmed TipTap/ProseMirror-based —
  the same editor family this studio's own canvas uses) with headings, bold/italic/
  strikethrough, subscript/superscript, alignment, horizontal rules, bulleted/numbered
  lists; **drafts with autosave**; **version history** (revert a draft to a prior saved
  version); **post templates**; **recipe blocks with structured schema.org markup**; poll
  embeds. A post gets an editable, brandable URL/slug independent of the auto-generated
  one.
- **Ghost** (ghost.org's own comparison page, fetched/search-checked 2026-08-28): a
  materially richer block set than Beehiiv, including **email-only blocks** (content that
  renders ONLY in the emailed version, not the web version of the same post — a real,
  named distinction between the two output surfaces of one document), **call-to-action
  blocks**, and **product blocks** (showcasing a product inline).
- **Beehiiv** (beehiiv's own blog, search-checked 2026-08-28): a plainer block set (H1/
  H2/H3, text, images, video, buttons) — "nothing too fancy" — positioned as a
  growth/monetization platform first, a writing surface second.

### Metadata fields (the load-bearing finding for this format)

A newsletter's real metadata is NOT one field but several, each with its own job and its
own character-length norm — the same "several distinct facts, not one" shape ADR 0024
already applies to video Packaging:

- **Subject line** — distinct from the post's own title. Practical-limit guidance
  converges across independent sources (emailtooltester.com, brand.ucla.edu, Salesforce/
  Indiana University's own send guide, search-checked 2026-08-28): **mobile clients
  truncate around 30–35 characters**, so the load-bearing content must sit inside the
  first ~33 characters; the general safe ceiling cited is **~50 characters**. Mailchimp's
  own **Subject Line Helper** (mailchimp.com, fetched 2026-08-28) gives LIVE feedback as
  you type — word count, character count, emoji use, punctuation use — a real, shipped,
  in-editor counter/advisor pattern, not just a static limit stated once.
- **Preview text / preheader** — a SEPARATE field from the subject line, shown beside it
  in the inbox list. Converging sources (Litmus, Knak, Mailmodo, Omnisend, ActiveCampaign,
  search-checked 2026-08-28) put the practical range at roughly **40–130 characters**
  depending on client, with **30–55 characters typical on mobile**. The single most
  load-bearing writing-craft rule found: **"don't repeat what you already wrote in the
  subject line"** — preview text is stated function is to ADD information the subject
  didn't have room for, not restate it, and **front-load it, because a chunk gets cut
  off**. A real, sharp failure mode is named too: **if a preheader field is left empty,
  the email client shows a RANDOM SNIPPET pulled from the email body instead** (often the
  "view this email in your browser" boilerplate line) — several sources cite this as the
  reason a preheader is worth setting deliberately rather than leaving blank.
- **From name / From email address** — a real, separate identity field distinct from
  subject and preview text (Mailchimp's own "Email Info panel" groups these three
  together as the trio shown in an inbox preview).
- **Post URL / slug** — editable and brandable (Substack), functioning as the post's own
  SEO/sharing identity, independent of both the subject line and the on-page title.
- **Social preview image** — a custom graphic (distinct from any inline body image)
  representing the post when shared as a link elsewhere (Substack's own "Social preview"
  setting) — the email-newsletter-world's version of an Open Graph image.
- **SEO metadata** (title/description) — a further, THIRD pair of title/description
  strings distinct from both the subject line and the post's own on-page title, present
  in Substack's editor per the search summary — flagged as found but not independently
  fetch-confirmed in full detail this pass.

### Checks and warnings

- **Subject Line Helper** (Mailchimp) — live word/character/emoji/punctuation feedback,
  already named above.
- **Spam-trigger-word / deliverability checkers** — a real, common THIRD-PARTY tool
  category (Truelist, Benchmark Email's own built-in subject-line checker, InboxAlly,
  Enrichley, Smartlead — all search-checked 2026-08-28), not universally built into the
  writing tool itself. Converging pattern: scan subject line (and sometimes body) against
  a list of 40–500+ known trigger words across categories (urgency, financial, deceptive
  language), penalize ALL CAPS, multiple exclamation marks, and subject lines over ~70
  characters, and return a plain grade (Truelist's own is A+ to F) or numeric score
  (Benchmark's own: 75+ = "no major red flags"). **Honest note**: this is graded/scored
  feedback, the exact shape ADR 0004 forbids the studio from building for its own
  writing-quality checks — if this instrument is ever considered for the studio, the
  scoring convention itself would need to be re-shaped into a plain fact/finding, the
  same translation ADR 0024 already did for YouTube's own numeric limits.
- **Sender authentication warnings** (SPF/DKIM/DMARC) — infrastructure-level, not
  writer-level; some spam-checker tools (InboxAlly) fold this into their score. Named
  for completeness, almost certainly out of scope for a PRE-PRODUCTION writing tool
  since it concerns the SEND infrastructure, not the words.

### Preview forms

- **Inbox Preview** (Mailchimp) — renders the actual email across different clients and
  devices, so a writer can see how it will really look before sending — the newsletter
  world's version of the "surrounding chrome" preview convention this studio's own
  Packaging research already found standard for YouTube surfaces
  (`0024-packaging.md`/`export-destinations-and-primary-actions.md`'s own family of
  findings: mock the real destination, don't just show raw text).
- **The subject + preview-text-as-shown-in-an-inbox-row** is itself a standard preview
  form (Mailchimp's own Email Info panel groups From/Subject/Preview as literally what a
  recipient's inbox row shows).
- **"View in browser" / web version link** — confirmed as a near-universal newsletter
  convention by general knowledge of the format and corroborated indirectly (one spam-
  checker source names the default fallback preheader text email clients show when a
  preheader is left blank as literally "the 'view this email in your browser' boilerplate
  line," implying its near-universal presence) — a defensive fallback because images and
  HTML rendering can break inside an email CLIENT in ways a web page never does. This
  pass could not independently fetch a first-party page stating the convention outright,
  so it is recorded at moderate rather than full confidence.

### Export / send shape

- **Scheduled send** — universal across every tool checked.
- **A/B subject-line testing** — confirmed shipped in Substack (search summary,
  "creators can A/B test headlines") — send two subject-line variants to a sample of the
  list, the stronger performer goes to the rest. A real, named instance of the
  candidate-list pattern (multiple options, one eventually chosen) this studio's own
  Packaging already uses for YouTube titles (ADR 0024 §6) — but for EMAIL the test
  target is the subject line specifically, not a title-equivalent for every surface.
- **Personalization / merge tags** (Mailchimp's own documented feature, fetched
  2026-08-28) — dynamically insert subscriber-specific data (first name, custom fields,
  current date) into the subject line or body; either Mailchimp's own system tags or
  ones auto-created from list fields.
- **One-click unsubscribe** — as of **February 2024**, Gmail and Yahoo (Resend's own blog,
  Mailgun, AWS, Security Boulevard, search-checked 2026-08-28, all converging)
  **require** any sender pushing 5,000+ messages/day to those domains to implement
  RFC 8058 one-click unsubscribe on every commercial/promotional message (transactional
  mail is excluded); enforcement escalated from delayed-delivery warnings to permanent
  rejection through 2025. This is separate from, and stricter/faster than, the
  **legal** CAN-SPAM floor: the FTC's own compliance guide (ftc.gov, fetched/
  search-checked 2026-08-28) requires only a **clear, working opt-out mechanism**
  honored within **10 business days**, functional for at least 30 days after the message
  is sent. (One deliverability-vendor source claimed a stricter "48 hours" figure for
  processing — that appears to be a platform's own OPERATIONAL best-practice advice, not
  the FTC's legal standard; the 10-business-day figure is the one directly sourced to the
  FTC's own guide and should be treated as the authoritative number.) **The plain
  takeaway for a writing tool**: a visible, working unsubscribe mechanism is not optional
  trim, it is a LEGAL requirement on every commercial email regardless of list size, and
  Gmail/Yahoo now enforce a specific technical FORM of it (one-click) on top of the legal
  floor for anyone sending at volume.

### Length / format constraints

No hard body-length limit was found for the newsletter body itself (unlike every social
platform below) — the real constraints all sit on the METADATA fields: subject line
(~33–50 characters), preview text (~40–130 characters). This is a genuine structural
difference from Thread/social formats, where the hard constraint is on every unit of the
BODY itself.

### Found along the way (Newsletter)

- **Reading-time estimates are a real, common BLOG convention (Medium and others) but
  were NOT confirmed as a standard newsletter-EDITOR feature** in any of Substack/Ghost/
  Beehiiv/Mailchimp — one source states plainly that "email newsletters that link to
  articles don't always include reading time estimates," suggesting this is closer to a
  general web-writing convention creators sometimes ADD than a newsletter-tool-native
  field. Recorded as a genuine mixed/negative result, not assumed present.
- **Ghost's "email-only block"** — content visible in the sent email but not the public
  web page of the same post — is a real, load-bearing structural idea worth naming on its
  own: it means a real dedicated tool already treats "the newsletter" and "the web
  version" as two RENDERINGS of one document that can diverge in places, not strictly
  identical outputs.

---

## Format 2 — Thread (X/Twitter, and the wider short-post/thread family: Threads, Bluesky, Mastodon)

Tools checked: **Typefully**, **Hypefury**, **Buffer**, **Hootsuite**, plus each
platform's own first-party constraints.

### Composition features

- **Typefully** (typefully.com's own changelog, search-checked 2026-08-28) is the
  clearest, most-detailed real precedent found for a DEDICATED thread-writing surface:
  a **split-view composer** — raw composition on one side (every post in the thread
  stacked vertically, each with its own live character counter and a drag handle),
  **rendered preview** on the other side showing "exactly how each tweet will look."
  **Drag-to-reorder** lets a writer grab a post and drop it elsewhere in the thread
  without retyping. **Auto-split**: paste one long block of text and the tool cuts it
  into a clean multi-post thread automatically, with "cleaner thread breaks" as an
  explicitly iterated-on feature (a changelog entry specifically calls out improving the
  split quality) — i.e., automatic paragraph/sentence-boundary-aware splitting is treated
  as a real, non-trivial feature worth its own release notes, not a naive fixed-length
  chop.
- **Hypefury/Buffer** (search-checked 2026-08-28): Buffer's own product page states it
  does **NOT auto-split** — every post in a thread must be composed by hand — a real,
  confirmed contrast with Typefully's auto-split, showing this is a genuine feature
  choice some tools make and others don't, not a universal.

### Checks and warnings

- **Live character counter per post**, with a **visual progress ring** as the count
  approaches the platform limit (search-checked 2026-08-28), plus **pre-publish
  validation** that flags any individual post exceeding the limit before it can be sent.
- **Platform-accurate counting**: Typefully's own tool page states it "uses the same
  weighted-counting library for accurate character counting as X itself" — a real,
  load-bearing detail, because platforms do NOT all count characters the same way.
  **Bluesky and Threads count by grapheme cluster — "what you see is what's counted"**
  (ferryman.io, search-checked 2026-08-28) — while other platforms weight emoji, links,
  and certain scripts differently from plain Latin characters. This is directly relevant
  to a studio that writes bidi Arabic content: a naive `.length`-based counter would
  under- or over-count in ways a grapheme-cluster-aware counter would not, the same class
  of correctness issue this corpus's own research already flags for grapheme-aware
  counting elsewhere (ADR 0024 §3's own "grapheme clusters, not code units" rule for
  YouTube title/description counts — independent confirmation the same discipline
  matters for thread platforms too).

### Metadata fields

Threads carry almost none of a newsletter's metadata richness — there is no
subject-line-equivalent field; the FIRST post in the thread functions as the de facto
headline/hook by convention, not by a declared field. Two real per-unit fields were
found:

- **Thread numbering** — the "1/n" convention (closedad.com, search-checked
  2026-08-28): "draft completely, count posts, then add numbering like 1/7, 2/7…" —
  i.e., numbering is typically added AFTER the thread is complete and the total is
  known, not typed in from the start. Real composer tools automate this: "auto thread
  numbering with options to toggle between 1/n, '1.', a 🧵 emoji, or a custom prefix
  with one click" (search-checked 2026-08-28) — several distinct numbering CONVENTIONS
  coexist in the wild, none universally standard, all real.
- **Alt text per image** — a real, named, per-attachment accessibility field. X's own
  rollout (TechCrunch, search-checked 2026-08-28) shows a visible "ALT" badge on any
  image carrying alt text, revealing the description on hover. **Confirmed NOT
  mandatory** — encouraged and periodically prompted for, never enforced — a genuinely
  different posture from a newsletter's unsubscribe link (which IS legally required).

### Preview forms

The rendered-preview-beside-the-raw-composer split view (Typefully, described above) is
the dominant real form — see exactly how each post will look, in place, while still
editing the raw text.

### Export / send shape

- **Schedule the whole thread** as one unit, or post immediately.
- **Bulk scheduling via CSV** (Hootsuite, for hundreds of posts at once) — an
  agency/team-scale feature, unlikely to be relevant to a single-writer pre-production
  tool but named for completeness.
- **Cross-posting with per-platform re-adaptation** is a real feature category (Buffer/
  Hypefury both support posting the same content to multiple networks) — because each
  network's own limit differs, a real cross-posting tool has to re-check/re-split the
  SAME content per destination rather than assuming one draft fits everywhere.

### Length / format constraints — the hard, platform-enforced numbers (the clean contrast with Newsletter)

Confirmed 2026 figures, multiple independently converging sources (ferryman.io,
ferryman.io's own per-platform pages, postory.io, search-checked 2026-08-28):

| Platform | Per-post limit | Counting method |
|---|---|---|
| X (Twitter), free | 280 characters | Not grapheme-cluster (weighted counting, per Typefully's own tool description) |
| X (Twitter), Premium/Premium+ | up to 25,000 characters | Same weighted method |
| Bluesky | 300 characters | Grapheme cluster ("what you see is what's counted") |
| Threads (Meta) | 500 characters | Grapheme cluster |
| Mastodon | 500 characters | Not confirmed grapheme-based this pass |
| LinkedIn (post, not thread-native) | 3,000 characters | Not confirmed this pass |

LinkedIn does not natively "thread" the way X does — instead it ships a **document/
carousel** format (authoredup.com, contentin.io, search-checked 2026-08-28): a
multi-page PDF (or PowerPoint/Word, with a real caveat that conversion can shift fonts/
layout) rendered as a swipeable carousel, with NO character limit on the carousel
content itself, paired with a much SHORTER accompanying caption (a real practitioner
range of 300–800 characters is cited, well under the 3,000-character post ceiling) —
this is functionally a different genre (a slide deck, not a text thread) and is named
here as an honest boundary case: "thread" on LinkedIn does not mean what it means on
X/Threads/Bluesky/Mastodon.

### Found along the way (Thread)

- **Every checked thread composer treats the character-limit check as PER-UNIT, live,
  and blocking** (pre-publish validation), never a single whole-thread count — a
  structurally different check shape from a newsletter's own subject/preview-text limits
  (which are per-FIELD, not per-repeating-unit).
- **The grapheme-cluster-counting finding is the single most load-bearing incidental
  result of this whole pass for a bidi-content studio** — it is exactly the class of
  correctness bug (miscounting non-Latin/composed characters) this corpus's own
  `rtl-and-localization.md`/ADR 0024 work has already had to fix once for YouTube's
  counts; a thread-format instrument built without re-checking this would risk repeating
  a bug this project has already paid to learn about.
- **No dedicated thread-composer tool checked ships anything resembling a "spam
  checker"** — the newsletter world's deliverability-scoring instrument category has no
  real counterpart in the thread-writing tools surveyed; the only checks found are
  mechanical (character count, platform-format validity), never content-quality or
  trigger-word scoring. A genuine, confirmed asymmetry between the two formats' real
  instrument sets.

## Honest gaps

- Mastodon's and LinkedIn's exact character-counting METHOD (grapheme-cluster vs. other)
  could not be confirmed this pass — recorded as unconfirmed, not assumed.
- The "view in browser" web-version-link convention for newsletters is corroborated only
  indirectly (via a spam-checker source's mention of the default blank-preheader
  fallback text); no first-party newsletter-platform page was fetched confirming it
  directly as a stated convention.
- Substack's SEO-metadata fields (a claimed third title/description pair, distinct from
  subject line and preview text) come from a search summary only, not a direct fetch of
  Substack's own settings documentation — flagged for a future pass to confirm directly
  if the exact field boundaries matter to a build.
- This pass did not check ConvertKit, Revue (defunct), or other smaller newsletter
  senders directly — Substack/Ghost/Beehiiv/Mailchimp were judged sufficient breadth for
  a first landscape pass; a build brief wanting more coverage should say so.
- The FTC's 10-business-day figure and the "48 hours" figure found in one deliverability
  blog genuinely disagree in this pass's own sources — reported both, with the FTC's own
  page treated as authoritative, rather than silently picking one.

## Index line to add

- [Newsletter and thread tools — what a writer plainly needs](newsletter-and-thread-tools.md) — per-format landscape for the studio's linked-repurposing feature (script → Newsletter / Thread, each format's instrument set declared as DATA, per owner ruling). **Newsletter** (Substack, Ghost, Beehiiv, Mailchimp): metadata is SEVERAL distinct fields with distinct length norms, not one — subject line (~33–50 chars, mobile-truncated), preview text/preheader (~40–130 chars, a SEPARATE field that must ADD information rather than repeat the subject, with a real failure mode when left blank — the client shows a random body snippet instead), From name/address, brandable URL/slug, social-preview image, SEO title/description; checks include Mailchimp's live Subject Line Helper and a real but THIRD-PARTY spam-trigger-word/deliverability-score checker category (a scored-verdict shape ADR 0004 would need to re-translate, not adopt as-is); one-click unsubscribe is now a Gmail/Yahoo TECHNICAL requirement (Feb 2024, RFC 8058, 5,000+/day senders) layered on top of CAN-SPAM's own LEGAL floor (FTC: opt-out honored within 10 business days, not the "48 hours" one secondary source claims); no hard body-length limit exists, only the metadata fields carry real limits. **Thread** (Typefully, Hypefury, Buffer, Hootsuite, plus X/Threads/Bluesky/Mastodon/LinkedIn's own platform limits): the opposite shape — every POST is a hard, platform-enforced, PER-UNIT limit (X 280/25,000 Premium, Threads 500, Bluesky 300, Mastodon 500, LinkedIn 3,000-but-not-thread-native, using a swipeable-carousel format instead), checked live with a progress ring and blocking pre-publish validation; almost no metadata beyond per-image alt text (real, encouraged, confirmed NOT mandatory) and a numbering convention ("1/n" family, several real variants, typically applied AFTER drafting); Bluesky/Threads count by GRAPHEME CLUSTER ("what you see is what's counted") while X uses a different weighted method — flagged as directly relevant to this studio's own bidi/Arabic counting correctness, a bug class this project has already had to fix once for YouTube's own counts (ADR 0024 §3). No spam/quality-scoring instrument category exists anywhere in the thread-tool world, a genuine asymmetry with Newsletter's own real deliverability-checker category. Checked 2026-08-28.
