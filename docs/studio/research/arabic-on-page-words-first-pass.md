# Arabic words for Katib Studio's own on-page strings — research log

**Provenance:** Claude Sonnet 5 · subagent · 2026-09-26

Model doing this pass: Claude Sonnet 5 (exact model ID `claude-sonnet-5`).
Repo NOT changed. This file only.

Scope: the words the studio itself writes onto an Arabic-project page, that have no
Arabic on record today. Chrome (menus, buttons, status bar) is out of scope by ruling
(CLAUDE.md: "The chrome ... stays English by ruling. Don't translate chrome.").

## 0. What was read first (the corpus, per the standing rule)

1. `docs/studio/research/INDEX.md` — full index read. No entry directly holds Arabic
   words for: "Untitled section" / "Write…" / "Untitled [Format]" / "email(s)" / "tags"
   (as a settled single word) / "Script" as a document-title word split by dialect. The
   two entries closest to this task are `arabic-section-role-words.md` (section-role
   words, including Context/Payoff beat/Sponsor read/Cold open) and
   `arabic-video-production-naming-conventions.md` (production/hand-off vocabulary,
   including the Tags flag and the Script split-by-register finding).
2. `docs/studio/research/arabic-section-role-words.md` — read in full. It ALREADY holds
   passes on Context, Payoff beat, Sponsor read and Cold open (2026-09-05, WebSearch only,
   "nearly every direct fetch in this session was blocked by the network egress proxy").
   Its own verdicts, carried forward here rather than re-composed:
   - **Context**: no settled idiom; aggregate search shows "السياق" (context) or
     "المشكلة" (the problem) used descriptively for this beat. Composition, not settled.
   - **Payoff beat**: no settled idiom; the same guidance frames the beat as "الحل"
     (the solution), which names the content, not a craft term for "payoff" itself.
   - **Sponsor read**: no term for the SEGMENT itself. YouTube's own Arabic help settles
     the surrounding concept ("المحتوى المرتبط بعلامة تجارية" branded content, "عروض
     الرعاية المالية" sponsorship offers, "الترويج المدفوع" paid promotion) but none names
     the presenter's spoken read as its own artifact. "فقرة الرعاية" is that pass's own
     composition, not attested.
   - **Cold open**: none found anywhere. "قبل التترات"/"قبل الجنريك" (before the credits)
     names the STRUCTURAL POSITION, not the technique.
   This pass re-checks these four with direct fetches (this session's WebFetch/WebSearch
   are live) rather than composing from scratch, and adds the six words that entry does
   not cover at all: Untitled section, Write…, Untitled [Format]/Untitled Script,
   email(s), tags, Script (with dialect question).
3. `docs/studio/research/arabic-video-production-naming-conventions.md` — read in full.
   Holds: **Script** — "السكريبت" (transliteration, dominant in creator/YouTube-culture
   register) vs. "النص" or "السيناريو" (MSA/formal register, closer to film/drama) —
   "genuinely mixed by register, not a gap", checked 2026-08-23, no dialect breakdown.
   Holds: **Tags** — MIXED even officially: YouTube's own Arabic help says "العلامات";
   the studio's current choice "الوسوم" is common general Arabic but not YouTube's exact
   string; creator-education sources say "الكلمات الدلالية" (closer to "keywords").
4. `docs/studio/reference/arabic-project-journey-2026-09-25.md` §1.3 (the "words with no
   record" table) — read in full. Confirms, as of 2026-09-25, still **not found** for:
   "Untitled section" / "Untitled project" / "Untitled Script" (needs "owner's native
   check"), the "Write…" placeholder (needs "owner's native check"), and the sequence
   step noun "email(s)" (needs "owner's native check"). Confirms Script is
   register-split (النص / السكريبت) per the production-naming entry, "which register the
   studio's seed takes" left open. Confirms Tags is the same three-way mixed finding.
5. `docs/studio/reference/ai-writing-signs.md` — read in full, so any Arabic phrasing
   quoted or recommended below is checked against it: no promotional inflation, no
   "not just X but Y", no invented urgency, say the one thing once plainly. Nothing found
   below is *composed prose* offered as a UI string — every Arabic form given is either a
   quoted attested usage or explicitly flagged as this pass's own construction.

---

## Findings, one word at a time

### 1. "Context" (video script section role — the beat that sets up what the viewer needs to know)

**No settled idiom. Composition only.**

- Carried forward from `arabic-section-role-words.md` (2026-09-05): Arabic YouTube-script
  guidance describes this beat as **"السياق"** (context) or **"المشكلة"** (the problem),
  in aggregate, search-indexed usage — not a quoted, named craft term.
- New this pass: fetched `ghostwritingllc.com/ar/blog/how-to-write-a-video-script-for-youtube/`
  directly. It carves the same beat differently again, calling it **"الإعداد وعرض القيمة"**
  ("the setup and the value proposition," placed at 0:45–2:00, "tell the viewer specifically
  what they'll learn"). This is a THIRD framing, not a second confirmation of "السياق" — three
  different Arabic guides name this structural beat three different ways.
  (ghostwritingllc.com/ar/blog/how-to-write-a-video-script-for-youtube/, fetched 2026-09-26;
  note this quote came back through an automated page-summary tool, not a manual read, so it
  is reported at lower confidence and flagged as such.)
- **Verdict: none/composition, unchanged from the corpus.** Three sources, three different
  words for the same beat, is itself the finding: Arabic YouTube-script writing guides do not
  converge on a fixed craft term for "context," the way they do for "hook" or "CTA."

### 2. "Payoff beat" (the beat that delivers what the hook promised)

**No settled idiom. Composition only.**

- Carried forward: the corpus's aggregate search frames this as **"الحل"** (the solution, in
  a problem→solution structure) — names the content of the beat, not a craft term for
  "payoff" itself.
- New this pass: the same `ghostwritingllc.com` guide calls the equivalent section
  **"الجسم: 'كيفية القيام بذلك'"** ("the body: 'how-to'") — again a structural label for a
  how-to video specifically, not a craft term transferable to any video's payoff beat.
- **Verdict: none/composition, unchanged.** No source anywhere in two passes names "the
  moment that pays off the hook's promise" as its own thing in Arabic.

### 3. "Sponsor read" (the paid, disclosed segment the presenter reads for a sponsor)

**No fixed noun for the segment/artifact itself — but a real, attested spoken/written
convention for ANNOUNCING one was found this pass.**

- YouTube's own official Arabic help (`support.google.com/youtube/answer/154235?hl=ar`,
  fetched 2026-09-26) gives real, exact definitions for the surrounding concepts:
  - **"عروض رعاية"** (sponsorship offers/sponsorships)
  - **"مواضع إعلانات مدفوعة للمنتجات"** (paid product placement)
  - **"توصيات"** (endorsements/recommendations — content reflecting the creator's own opinion)
  None of these three names the presenter's spoken segment itself as an artifact — they name
  the surrounding legal/disclosure categories, confirming the corpus's 2026-09-05 finding.
- **New, real, attested convention found this pass**: Arabic podcasts — checked against
  live episode pages, not just guidance — open a sponsor segment with the spoken/written
  formula **"هذه الحلقة برعاية [X]"** / colloquially **"الحلقة دي برعاية [X]"** ("this
  episode is sponsored by X"). Confirmed across multiple real, independent, currently-live
  Arabic podcasts' own episode descriptions: G.Talks (sponsored by e& Egypt and Madinet
  Masr), بودكاست كلام (sponsored by Mostaql), جولان مع محمد الشثري (sponsored by Sulalat),
  اشتري مني (sponsored by Mashreq Neo/Juhayna), بودكاست أبجورة (sponsored by KMG Holding) —
  checked via Spotify/Apple Podcasts listings, 2026-09-26. This is a genuine, live, native
  convention — but it is a SENTENCE PATTERN a host says, not a fixed noun that could label a
  section/heading the way "Hook" or "CTA" do.
- **A negative result worth recording, because it demonstrates the "don't make one up" rule
  in practice**: an earlier automated web-search summary in this session claimed YouTube's
  Arabic help gives the example phrase **"كلمة من رعاتنا"** ("a word from our sponsors") for
  introducing a sponsor segment. This was checked directly two ways — a direct fetch of the
  cited YouTube help page (which does not contain the phrase) and a dedicated search for the
  exact phrase "كلمة من رعاتنا" / "كلمة من الراعي" (returned zero hits anywhere in real
  Arabic usage; only unrelated religious/linguistic results about "راعي" = shepherd came
  back). **This phrase is not real. It was a fabrication by the search-summarization step,
  not a finding**, and it is excluded from the answer below.
- **Verdict: no settled noun for the segment itself.** "هذه الحلقة برعاية" is the real,
  attested phrase if the studio ever wants a natural in-context sentence; it does not answer
  "what do you call the segment" as a label word. "فقرة الرعاية" (from the corpus) remains
  this pass's own composition, not attested in use anywhere.

### 4. "Cold open" (the very first shot/line, before any setup, that earns the scroll)

**None found — checked again, independently, still nothing.**

- Carried forward: the corpus (2026-09-05) found nothing after repeated targeted searches;
  only the STRUCTURAL POSITION "قبل التترات"/"قبل الجنريك" (before the credits) is named,
  never the technique.
- New this pass: fetched Arabic Wikipedia's own **"شارة بداية"** (opening titles) article
  directly (`ar.wikipedia.org/wiki/شارة_بداية`, 2026-09-26) — the one page most likely to
  define an adjacent/opposite concept. It defines only the opening-titles segment itself
  ("ما يكون في بداية أي فيلم أو مسلسل") and does not mention any concept of a scene or
  segment that plays before it.
- **Verdict: none found.** Searched this pass: Arabic Wikipedia's شارة بداية article,
  general Arabic cold-open queries, Arabic screenwriting-fundamentals material (no new hits
  beyond the corpus's prior arageek.com/sollywood.com.sa/enabbaladi.net searches). The
  concept does not have a settled Arabic name anywhere found across two independent passes.

### 5. "Untitled section" (an unnamed section heading, mid-document)

**The base word ("Untitled") is settled; applying it to a SECTION specifically has no
product precedent found.**

- **"Untitled document/file" itself is thoroughly settled** as a live, official,
  first-party string, confirmed by direct fetch of Google's own help pages
  (`support.google.com/docs/answer/49114?hl=ar` and
  `support.google.com/a/users/answer/10665800?hl=ar`, both fetched 2026-09-26): Google's own
  convention is **"[TYPE] + بلا عنوان"** — "مستند بلا عنوان" (Untitled document), "جدول
  بيانات بلا عنوان" (Untitled spreadsheet), "عرض تقديمي بلا عنوان" (Untitled presentation),
  "فيديو بلا عنوان" (Untitled video). Notion officially ships an Arabic interface
  (`notion.com/help/change-your-language`, fetched 2026-09-26, confirms Arabic is in
  Notion's supported-language list and that "the Notion interface will be mirrored" for it);
  "بدون عنوان" is the word used describing Notion's own untitled-page behaviour, though this
  pass could not independently pull a first-party Notion Arabic screenshot/string to confirm
  the exact live wording (Notion is closed-source with no public localization file the way
  WordPress has).
- **But every one of these — Docs, Sheets, Slides, Notion's page — is a whole FILE or a
  whole PAGE**, not a SECTION heading nested inside one document the way Katib's
  `projectTreeModel.ts`/outline nodes work. No product was found that gives an interior,
  unnamed section its own distinct "Untitled" fallback string, separate from the
  document-level one.
- **Verdict: none found for the SECTION-specific case.** The word "بدون عنوان"/"بلا عنوان"
  is real and settled at the whole-document level; whether the studio's own section-level
  case should reuse it or needs its own phrasing is a genuine open question this pass cannot
  close from precedent, consistent with `arabic-project-journey-2026-09-25.md`'s own "owner's
  native check" flag.

### 6. "Write…" (the empty paragraph's placeholder)

**A real, attested, shipped product string was found.**

- Google Docs shows no inline placeholder text in an empty document body (a blank canvas,
  no "type here" prompt) — checked via the fetched Google support page and general
  knowledge of the product; nothing to cite.
- **WordPress's Gutenberg block editor** — a real, large-scale, officially Arabic-localized
  paragraph/block editor, translated collaboratively on WordPress's own public platform —
  ships the exact string (English source) *"Empty block; start writing or type forward
  slash to choose a block"*, translated into Arabic as:
  **"مكوّن فارغ؛ ابدأ بالكتابة أو اكتب شرطة مائلة لاختيار مكوّن"**
  Confirmed by two independent direct fetches of the live GlotPress translation page
  (`translate.wordpress.org/projects/wp/dev/ar/default/`, filtered for "Start writing",
  2026-09-26) — the same string came back both times.
- The load-bearing fragment for the studio's own shorter "Write…" placeholder is
  **"ابدأ بالكتابة"** ("start writing") — a real, shipped, official Arabic UI string for
  exactly this situation (an empty paragraph block in a continuous-canvas editor), from the
  single most comparable real product architecture to Katib's own ProseMirror page.
- Notion's own per-block empty-state placeholder in Arabic could not be independently
  confirmed (Notion has no public localization file to check the way WordPress does; search
  only surfaced general Arabic Notion tutorials describing the "/" command in English terms).
- **Verdict: real precedent found (WordPress Gutenberg).** Note the register difference:
  WordPress's string is a full imperative clause with a colon-like structure ("Empty block;
  start writing or type / to choose a block"), not a short one-word-plus-ellipsis the way
  English "Write…" reads — the studio would need its own call on whether to keep the short
  register or match the fuller instructional one.

### 7. "Untitled [Format]", e.g. "Untitled Script"

**The pattern is settled (Google's own convention); the specific compound is this pass's
composition from two confirmed real parts, not itself attested.**

- As under #5: Google's own live help pages confirm the pattern **"[TYPE] بلا عنوان"** is
  applied consistently across every Google Workspace file type it has (document,
  spreadsheet, presentation, video) — this is a real, first-party, multi-instance product
  convention, not a one-off.
- No product anywhere has a project/file type literally called "Script" the way the studio
  does (Google's types are generic office-document types; nothing maps 1:1 onto "a video
  script" as its own named file type).
- Applying the confirmed pattern to the studio's own already-settled, register-split word
  for "Script" (see #10) composes as **"سكريبت بلا عنوان"** (creator/transliteration
  register) or **"نص بلا عنوان"** (MSA/formal register) — both grammatically correct
  constructions from two independently-confirmed real forms, but neither phrase itself was
  found already in use anywhere; this is this pass's own composition, flagged as such.
- **Verdict: pattern settled, compound composed, not independently attested as a whole.**

### 8. "email" and "emails", with the plural's forms

**Settled, split by register — the same shape as "Script."**

- MSA: **"بريد إلكتروني"** functions as a mass/collective noun for "email" in general (like
  English "mail"); **"رسالة بريد إلكتروني"** is the correct singular countable ("an email
  message"); the correct MSA plural for counting several is **"رسائل بريد إلكتروني"**
  ("email messages").
- **Confirmed live in a real product, in exactly the studio's own sense** (a numbered step
  in an automated sequence of emails): Zoho Campaigns' own Arabic-language marketing pages
  (`zoho.com/ar/campaigns/email-marketing/features.html`, fetched 2026-09-26) describe its
  email-automation workflows and use **"رسائل بريد إلكتروني"** for the plural, in a sentence
  about a workflow that sends a series of emails via drag-and-drop triggers — this is a real
  Arabic email-marketing product's own choice for the closest real-world analogue of the
  studio's `sequenceProfiles.ts` `stepNoun`.
- Colloquial/creator register: **"إيميلات"** (a broken, transliterated plural) is real and
  live — confirmed in ordinary Arabic marketing-blog usage, e.g. a page titled "أضخم قائمة
  إيميلات عربية وأجنبية للتسويق الإلكتروني" ("the biggest list of Arabic and foreign
  emails for email marketing," faisal2n.com, found 2026-09-26).
- **Verdict: settled, split by register** — "رسائل بريد إلكتروني" (MSA/formal, confirmed by
  a real Arabic email-marketing product in the studio's own sense) vs. "إيميلات" (informal,
  confirmed live in ordinary marketing-blog Arabic) — not a gap, a register choice, exactly
  parallel to the Script finding below.

### 9. "tags"

**Still mixed — but this pass upgrades one side of the corpus's existing finding from
"common general usage" to a second real product's own official choice.**

- Carried forward from `arabic-video-production-naming-conventions.md`: YouTube's own
  official Arabic help uses **"العلامات"** for "tags" on a video; the studio's current
  choice, **"الوسوم"**, is common general Arabic but was flagged as not matching YouTube's
  own exact string; creator-education sources separately say **"الكلمات الدلالية"**
  (closer to "keywords").
- **New this pass**: WordPress's own official Arabic localization — not just general usage,
  but WordPress's own shipped, first-party product string — also uses **"الوسوم"** for
  "Tags": confirmed via WordPress.com's own live Arabic tag-archive URLs
  (`ar.wordpress.com/tags/`), WordPress's own published Arabic style guide
  (`translate.wordpress.com/glossaries-and-style-guides/arabic-style-guide`), and general
  WordPress-Arabic-community documentation (ar-wp.com), searched 2026-09-26.
- **Verdict: still mixed, but no longer "one official platform vs. general usage."** It is
  now two real, independent, official first-party products disagreeing with each other:
  YouTube's "العلامات" vs. WordPress's "الوسوم" (the studio's own current choice). Creator
  sources' "الكلمات الدلالية" remains the third, non-official option. No single winner; the
  studio's existing choice ("الوسوم") now has a stronger, second, independent first-party
  citation behind it than the corpus previously recorded.

### 10. "Script", as the name of the document — does each Arabic variety have its own word?

**Settled: the split is by REGISTER, not by variety/dialect. No Arabic variety (Egyptian,
Levantine, Gulf, Maghrebi) was found to have its own distinct word for "a video script."**

- Carried forward from `arabic-video-production-naming-conventions.md`: **"السكريبت"**
  (transliteration) dominates Arabic YouTube-creator/freelance-marketplace usage;
  **"النص"** (the text, MSA) or **"السيناريو"** (scenario/screenplay, more
  film/drama-industry register) is what formal/MSA prose reaches for — "genuinely mixed by
  register, not a gap."
- **This pass specifically searched for a variety-specific word**, since the task asks it
  directly: searched Egyptian-dialect, Gulf/Khaleeji, and Maghrebi/Moroccan-Darija sources
  by name. Result: **no variety has a distinct word.** Every dialect-tagged source found
  (e.g. Khamsat freelancers advertising "كتابة سكريبتات لفيديوهات اليوتيوب باللهجة
  المصرية" — script-WRITING services delivered in Egyptian-dialect CONTENT) uses the exact
  same transliterated word, "سكريبت" (with informal spelling variants like "سكريبط"/
  "سكربت" seen), for the WORD "script" itself — the dialect tag describes the finished
  video's spoken Arabic, not a different name for the artifact. "سيناريو" is strongly
  associated historically with Egypt's film industry (Egypt being the classical center of
  Arabic cinema) but functions as ordinary loanword MSA used the same way across Gulf,
  Levantine and Maghrebi sources checked — not an Egyptian-dialect word.
- Searched directly for a Maghrebi/Darija-specific form (`"سكريبط" مغربي دارجة معنى`,
  2026-09-26): found only the same pan-Arabic transliteration and dictionary entries, no
  dialect-specific coinage.
- **Verdict: no, no variety has its own word.** The real axis of variation is register
  (formal MSA "النص"/"السيناريو" vs. transliterated creator-culture "السكريبت"), uniform
  across every Arabic-speaking region checked — the same register split, not a dialect
  split, that the corpus already found and this pass could not break.

---

## Summary table

| English word | Arabic found | Source(s) | Agree / disagree / none |
|---|---|---|---|
| Context | "السياق" / "المشكلة" (composition); a third guide says "الإعداد وعرض القيمة" | arabic-section-role-words.md (2026-09-05); ghostwritingllc.com/ar (2026-09-26) | Disagree (3 sources, 3 different words) — none settled |
| Payoff beat | "الحل" (names content, not craft term); "الجسم: كيفية القيام بذلك" (structural label) | Same as above | Disagree / none settled |
| Sponsor read (segment name) | none; but "هذه الحلقة برعاية [X]" is a real intro convention | YouTube help /answer/154235?hl=ar; live Arabic podcast episode pages (Spotify/Apple Podcasts), 2026-09-26 | None for a segment noun; agree on the intro-sentence convention |
| Cold open | none found | arabic-section-role-words.md (2026-09-05); ar.wikipedia.org/شارة_بداية (2026-09-26) | None — checked twice, independently |
| Untitled section | none for a section; "بلا عنوان"/"بدون عنوان" settled at document/page level only | Google Docs/Sheets/Slides help (fetched 2026-09-26); Notion help (Arabic supported, fetched 2026-09-26) | None for the section-specific case |
| "Write…" placeholder | "ابدأ بالكتابة" (start writing), inside "مكوّن فارغ؛ ابدأ بالكتابة أو اكتب شرطة مائلة لاختيار مكوّن" | WordPress Gutenberg, translate.wordpress.org (fetched twice, 2026-09-26) | Settled (one strong first-party source; register is fuller than English's short form) |
| "Untitled Script" | pattern "[TYPE] بلا عنوان" settled; "سكريبت بلا عنوان"/"نص بلا عنوان" composed, not attested as a whole | Google Docs/Sheets/Slides help (2026-09-26) | Pattern agrees; the specific compound is a composition |
| email(s) | "بريد إلكتروني"/"رسالة بريد إلكتروني", plural "رسائل بريد إلكتروني" (MSA); "إيميلات" (informal) | Zoho Campaigns Arabic (2026-09-26); general Arabic marketing usage (2026-09-26) | Settled, split by register (not a disagreement) |
| tags | "العلامات" (YouTube official) vs. "الوسوم" (WordPress official, = studio's current choice) vs. "الكلمات الدلالية" (creator usage) | YouTube help (corpus, 2026-08-23); WordPress.com/ar-wp.com (2026-09-26) | Disagree — two official products disagree with each other |
| Script (document title) | "النص"/"السيناريو" (MSA) vs. "السكريبت" (transliteration) — register split, NOT a dialect split; no variety has its own word | arabic-video-production-naming-conventions.md (2026-08-23); this pass's dialect-specific searches (2026-09-26, no hits) | Settled as a register split; "none" for any variety-specific word |

## A note on method and confidence

Two WebFetch calls in this pass returned model-paraphrased summaries rather than verbatim
page text (the ghostwritingllc.com fetch under #1/#2, and one YouTube ad-formats fetch under
#3) — these are flagged inline at lower confidence, per this file's own "don't make one up"
instruction, and are never the sole basis for a "settled" verdict above. Where a finding is
marked "settled" or "confirmed," it rests on either (a) an exact quoted string independently
reproduced by a second fetch of the same source (the WordPress Gutenberg placeholder), (b) an
official platform's own live help page fetched directly and quoted (Google Docs/Sheets/Slides,
YouTube's sponsorship-disclosure page), or (c) multiple independent live product pages agreeing
(Zoho Campaigns' plural, several real podcasts' own episode text). One claim surfaced by an
automated search summary — the supposed YouTube example phrase "كلمة من رعاتنا" — was checked
directly, found to be unattested anywhere, and is explicitly reported as a rejected fabrication
rather than included as a finding.

_Main session, 2026-09-26: kept as the first pass. The owner turned its translated role words down ("don't translate, think in arabic"), and `arabic-video-script-structure.md` replaced them with Arabic's own structure (ADR 0243 point 2). «النص» for the Script is the owner's own word from this pass's choices._
