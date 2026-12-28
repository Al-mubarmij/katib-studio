# The Arabic words for a document's section roles

**Provenance:** Claude Sonnet 5 · subagent · 2026-09-05

The studio's five project types (Video script, Short, Newsletter, Social thread, Article,
Campaign Message) seed each new document with a fixed set of named section **roles**
(`packages/packs/src/formats.ts`'s `structureTemplate` slots — Hook, Context, Payoff beat,
Section, Sponsor read, CTA, Cold open, Turn, Subject, Dek, P.S., Point, Closing post,
Headline, Closing ask, Proposition, Pillar, Proof, Boilerplate). When a hand-off packet is
delivered in Arabic, the packet's own chrome is already translated (`publishChrome.ts`,
`publishRecipeVocab.ts`, `deliverablesVocab.ts`), but these 19 role labels are not — a
Section heading in an Arabic delivery still reads "Hook" in Latin script. This pass asks,
for each role, **what an Arabic-writing professional actually calls that thing, in that
specific sense** — not a dictionary gloss of the English word, and not this pass's own
composition. Scope boundary: this is about the CONVENTIONAL NAME for the role/slot itself
(what a script line-producer, an email marketer, a copywriter or a journalist would call
that part of the document), never about translating a writer's own section content.

> **Later, 2026-12-28:** `arabic-campaign-document-parts.md` read the pages this pass could
> not, and settles Proposition («الرسالة الرئيسية», not «عرض البيع الفريد»), Proof, a
> newsletter's Dek («نص المعاينة»), P.S. and Closing ask. Where the two differ, it is right.

## Method

Corpus first, per the standing rule. Read `docs/studio/research/INDEX.md` in full, then:
`arabic-video-production-naming-conventions.md` (already settles **Hook** — mixed,
"الخطاف"/"الهوك" both live, register-interchangeable — **Section** — "قسم", settled MSA —
and **CTA** — "دعوة لاتخاذ إجراء", settled, confirmed by HBR Arabic's own glossary and
TikTok's own Arabic Ads help UI); `arabic-editorial-style-and-language-technology.md`,
`copywriting-deliverables-and-tools.md`, `copywriting-studio-features.md` and
`arabic-writing-software.md` (grepped for every one of the 19 terms' English and rough
Arabic keywords — none carries an Arabic form for any of the remaining 16 terms; these
files are about English-language conventions, tooling and limits, not Arabic vocabulary).
Also read the three files this brief named as repo sources of already-shipped Arabic
vocabulary: `packages/packs/src/publishRecipeVocab.ts`, `deliverablesVocab.ts` and
`publishChrome.ts` — `deliverablesVocab.ts`'s `shortColumns.hook: 'جملة الجذب'` is a real,
shipped repo source for a Hook-adjacent term, flagged below as a "found along the way"
item because it does **not** match the corpus's own "الخطاف/الهوك" finding for the same
English word in a different context (the shot-list column for a Short's hook line, versus
the section-role label).

For the remaining 16 terms, WebSearch (open in this environment). WebFetch was attempted
on several results; nearly every direct fetch in this session was blocked by the network
egress proxy — those rows are marked and their confidence lowered, citing the
search-indexed title/snippet only, never presented as a page actually read. Preferred
source classes, per the brief: platforms' own Arabic UI/help, Arabic marketing glossaries
(Harvard Business Review Arabic proved reliable again), Arabic journalism-training
material for headline/dek/standfirst, Arabic Wikipedia, Arabic freelance marketplaces,
and Arabic press-release wires for boilerplate.

## The terms

| Role (studio's English) | Sense | Arabic form(s) found | Confidence | Source, and date checked |
|---|---|---|---|---|
| **Hook** (video script) | The opening beat that earns the viewer's next 30 seconds | **"الخطاف"** (literal calque) and **"الهوك"** (transliteration) — both live, used interchangeably, sometimes in the same sentence/heading ("أسرار الـ Hook" / "الهوك أو الخطاف") | Mixed (settled as mixed — not a gap) | Reused verbatim from `arabic-video-production-naming-conventions.md`: sarahshahid.net/كيفية-كتابة-هوك-hook; nazsurchi.com/hook-2026, checked 2026-08-23 |
| **Section** (video script) | An ordinary, unremarkable part of a script or article | **"قسم"** | Settled (standard MSA) | Reused verbatim from `arabic-video-production-naming-conventions.md`, checked 2026-08-23; also `packages/packs/src/deliverablesVocab.ts:75` (`shotColumns.section: 'القسم'`) and `publishChrome.ts:76` ("السطر المرتبط" table's own `section` header uses "القسم") — the studio already ships this exact word |
| **CTA** (video script) | Call to action | **"دعوة لاتخاذ إجراء"** (a call to take an action) | Settled (high confidence — HBR Arabic's own glossary, and TikTok's own official Arabic Ads-help UI: "زر الدعوة لاتِّخاذ إجراء") | Reused verbatim from `arabic-video-production-naming-conventions.md`: hbrarabic.com/المفاهيم-الإدارية/دعوة-لاتخاذ-إجراء; ads.tiktok.com/help/article/in-app-behavior-call-to-action-button?lang=ar, checked 2026-08-23 |
| **Context** (video script) | The beat that sets up what the viewer needs to know | No settled idiom. Arabic YouTube-script guidance (search-aggregated, direct fetches blocked) describes this beat as **"السياق"** (context) or **"المشكلة"** (the problem): "الفصل الأول يشمل: السياق أو المشكلة... لبناء الأساس" (the first act covers the context/problem, to build the foundation). Descriptive usage observed in aggregate, not a quoted idiom from one read page. | Composition (aggregate search evidence; fetches blocked) | khamsat.com/video-script-writing; arwriterai.com; ghostwritingllc.com/ar (titles/snippets only), checked 2026-09-05 |
| **Payoff beat** (video script) | The beat that delivers what the hook promised | No settled idiom. Same guidance frames this beat as **"الحل"** (the solution) in a problem→solution structure: "بعد تقديم المشكلة... حان الوقت لوضع الحل" (after the problem, it's time for the solution) — a real pattern, but "الحل" names the content, not a craft term for "payoff" itself. | Composition (pattern observed, no craft term for "payoff") | Same sources as Context, checked 2026-09-05 |
| **Sponsor read** (video script) | The paid, disclosed segment the presenter reads for a sponsor | No term for the SCRIPT SEGMENT itself. YouTube's own official Arabic help settles the surrounding CONCEPT: **"المحتوى المرتبط بعلامة تجارية"** (branded content), **"عروض الرعاية المالية"** (sponsorship offers), **"الترويج المدفوع"** (paid promotion, the upload checkbox). None names the presenter's spoken read as its own artifact; **"فقرة الرعاية"** (the sponsorship segment) is this pass's own composition from those confirmed parts, not found in use. | Composition (surrounding concept official; segment term is this pass's construction) | support.google.com/youtube/answer/10588440?hl=ar; .../answer/154235?hl=ar, checked 2026-09-05 |
| **Cold open** (short) | The very first shot/line, before any setup, that earns the scroll | **None found.** Searched directly and repeatedly (general Arabic film/TV terminology glossaries — arageek.com, enabbaladi.net, sollywood.com.sa — and Arabic screenwriting-fundamentals material) for a "cold open" equivalent; nothing surfaced beyond English-language definitions and general descriptions of the concept. Arabic screenwriting-technical vocabulary does have "قبل التترات"/"قبل الجنريك" (before the credits/opening titles) as a genuine STRUCTURAL position, and colloquial descriptions like "مشهد افتتاحي" (an opening scene) or "افتتاحية" (an opening) exist, but none of these is a settled NAME for the cold-open TECHNIQUE specifically (jumping straight into story before any setup) — they describe position, not the craft concept. | None | Searched arageek.com/art/cinema-idioms-should-know, sollywood.com.sa, enabbaladi.net, and Arabic screenwriting-fundamentals PDFs; no attested term found, checked 2026-09-05 |
| **Turn** (short) | The beat where the short changes direction or reveals the point | **Mixed / partial match.** Classical Arabic screenwriting-fundamentals material (an academic scriptwriting textbook, flla.univ-djelfa.dz) uses **"نقطة التحول"** (the turning point) as standard, attested Arabic dramatic-structure vocabulary — "نقطة التحول من المبادئ الأساسية في الدراما الكلاسيكية" (the turning point is one of classical drama's basic principles) and even names a first/midpoint turning point explicitly. This is a REAL, attested term for the general screenwriting concept of a plot turn, but it was not found used specifically for a SHORT-FORM VIDEO's own beat (the sources discussing it are feature/drama-structure sources, not short-video craft guides) — so it is offered as the closest real precedent, not a confirmed match for this exact studio sense. | Mixed (real term for the general concept; not confirmed in the short-video-specific sense) | flla.univ-djelfa.dz/wp-content/uploads/2025/06/book1-gozim-ahmed.pdf (Arabic scriptwriting-fundamentals textbook, search-indexed excerpt), checked 2026-09-05 |
| **Subject** (newsletter) | The email's subject line | **"سطر الموضوع"** (the subject line) — a settled, widely and consistently used term across independent Arabic digital-marketing sources (not one vendor's house style). | Settled (multiple independent, live, real sources — not one platform's official UI, since Mailchimp has no full Arabic locale, but the term is uniform across the trade) | fourweekmba.com/ar/email-subject-line-generator; hellobar.com/blog/catchy-email-subject-lines (Arabic page); e3arabi.com; affde.com/ar/email-subject-lines-1.html; fastercapital.com (multiple Arabic pages), checked 2026-09-05 |
| **Dek** (newsletter — the preheader) | The email preheader, shown beside the subject in an inbox, not inside the body | **Mixed, two near-synonymous descriptive forms, neither platform-official.** Hsoub Academy's Arabic email-marketing guide reportedly calls it **"نص العنوان المسبق"**. Systeme.io's own Arabic help center (a real email tool's own help pages) titles a page **"ما هي معاينة البريد الإلكتروني؟"**, pointing to **"معاينة البريد الإلكتروني"**/**"نص المعاينة"**. Both fetches were blocked, so both are cited by title only. | Mixed (two live forms; bodies blocked, titles only) | academy.hsoub.com (title/snippet, blocked); help-ar.systeme.io/article/2968-what-is-an-email-preview (title/snippet, blocked), checked 2026-09-05 |
| **P.S.** (newsletter) | The postscript at the end of an email | **Composition, low confidence.** A search-indexed Arabic marketing blog (poptin.com, fetch blocked) reportedly glosses P.S. as **"ملحوظة لاحقة"** (a subsequent note) — plausible, correctly formed, but not confirmed by reading the page, and no second source repeats it. Arabic formal-email guidance discusses closings and signatures but never a P.S. convention; plain **"ملحوظة:"** or keeping **"P.S."** in Latin are both plausible but unattested. | Composition (one blocked-fetch source, uncorroborated) | poptin.com/blog/ar/how-to-write-ps-in-email (title/snippet, blocked), checked 2026-09-05 |
| **Point** (social thread) | One post carrying one clear point | **None found.** X's own Arabic help center names the THREAD as a whole ("سلسلة تغريدات") but calls every individual post "تغريدة" (a tweet) — generic, no sense of "one point" specifically. No Arabic creator-education source gives a distinct name to a thread's point-carrying post. | None | help.x.com/en/using-x/create-a-thread; youdo.blog/2022/03/03/thread; dalila.blog/2023/02/04/how-to-thread-on-twitter — none names the individual post, checked 2026-09-05 |
| **Closing post** (social thread) | The last post of a thread, saying what to read/watch/subscribe to next | **No settled idiom; the convention is attested, the name is not.** An Arabic blog on thread-writing (youdo.blog) states the convention plainly: "ينتهي الثريد بدعوة إلى الإجراء مثل طلب متابعة أو اشتراك" (the thread ends with a call to action). The post itself is not given a distinct name beyond "التغريدة الأخيرة" (the last tweet), a plain description. | Composition (convention confirmed real; no attested name for the post) | youdo.blog/2022/03/03/thread, checked 2026-09-05 |
| **Headline** (article) | The article's title line | **"العنوان"** (the title) generally, or **"عنوان المقال"** (the article's title/headline) specifically — settled, well-established Arabic journalism vocabulary confirmed across academic journalism sources and journalism-training material. **Found along the way, worth distinguishing:** Arabic journalism has a NARROWER, DIFFERENT term, **"المانشيت"** (manchette/masthead headline), which specifically means the large front-page banner headline a newspaper leads with — not simply any article's own title. The studio's sense here (an article's own title line) maps to "عنوان المقال"/"العنوان", not "المانشيت". | Settled | uotpa.org.ly/alostath (Arabic journalism-studies journal article on the headline's concept and function); cte.univ-setif2.dz (journalism-course lecture material); almerja.com/azaat (manchette definition); m.marefa.org/المانشيت_الرئيسي, checked 2026-09-05 |
| **Dek** (article — the standfirst) | The subhead under the headline that expands on it | **None found for this specific sense**, and this is a genuinely useful negative result: Arabic journalism DOES have a well-established, settled term for something adjacent — **"الاستهلال"** (the lead-in/opening) — described in academic journalism material as "مقدمة الخبر... الطعم اللذيذ ومصيدة القارئ" (the news item's introduction... the tasty bait and the reader's trap), capped at roughly 30 words / 3 lines. But "الاستهلال" names the NEWS LEAD — the opening paragraph EMBEDDED IN the story's own body text (hard-news writing) — not a separate, distinctly-typeset subhead line printed BETWEEN the headline and the body (the magazine "standfirst"/"dek" sense this studio means). Direct searches for an Arabic equivalent of "standfirst" itself returned no attested term; general descriptive suggestions ("العنوان الفرعي" — subheading, or "الملخص" — summary) exist only as this pass's or a search engine's own gloss, not as something read used in Arabic journalism practice for this specific typographic element. | None (a real, settled ADJACENT term exists — "الاستهلال" — but for a different journalistic element, the embedded lead, not the standfirst) | almerja.com/more.php?idm=191990 (الاستهلال/مقدمة الخبر); hibrpress.com (كيف يكون الاستهلال مصيدة); dictionary.cambridge.org/standfirst (English definition only, no Arabic found), checked 2026-09-05 |
| **Closing ask** (article) | The last section, saying what the reader should do next | **No settled idiom; a plausible composition from confirmed parts.** "الدعوة لاتخاذ إجراء" (CTA, confirmed settled above) supplies the "call to action" half; "خاتمة" (closing/conclusion) is standard Arabic for an article's ending section. One search-indexed Arabic source (daqaeq.net, on writing article endings) uses the descriptive phrase **"عبارات الدعوة الختامية"** (closing call-to-action phrases) in exactly this sense — a real, if generic-content-site, live use of a composed phrase rather than a specialist term. | Composition (confirmed parts; one live but generic-content-site use of the composed phrase) | daqaeq.net/كيف-اكتب-خاتمه-عن-أي-موضوع (title/snippet); blog.mostaql.com/call-to-action (CTA half only), checked 2026-09-05 |
| **Proposition** (campaign message) | The one thing the campaign promises; every asset is cut from it | **"عرض البيع الفريد"** (unique selling proposition), also **"الاقتراح البيعي الفريد"** — settled, confirmed by Harvard Business Review Arabic's own management/marketing glossary AND independently by Arabic Wikipedia's own article title. | Settled (multiple independent real sources, including HBR Arabic's own glossary — the same authority the corpus already trusts for CTA) | hbrarabic.com/المفاهيم-الإدارية/عرض-البيع-الفريد-2; ar.wikipedia.org/wiki/عرض_البيع_الفريد, checked 2026-09-05 |
| **Pillar** (campaign message) | One of the three to five ideas a campaign carries | **Mixed / composition.** **"ركيزة"** (singular) / **"ركائز"** (plural) is the standard, well-attested general Arabic word for "pillar" in a business/strategy sense — confirmed in real use across HBR Arabic articles and marketing-agency content ("3 ركائز لزيادة مبيعات قطاع السيارات", an HBR Arabic headline; a real Saudi marketing agency is even named "ركائز"). But no source found names a **"messaging pillar"/"campaign pillar"** as its own fixed marketing-strategy term — "ركيزة" is real and would be understood, but this pass found no source using it specifically for "one of the 3–5 ideas a campaign carries" the way English marketing names "messaging pillars" as a category. | Mixed (the base word is settled general vocabulary; the specific "messaging pillar" compound is this pass's own composition, not attested as a fixed term) | hbrarabic.com/زيادة-مبيعات-قطاع-السيارات (uses "ركائز" for strategic pillars generally); rakkaiz.com (an agency named "ركائز"), checked 2026-09-05 |
| **Proof** (campaign message) | A number, a result, or a customer's own words a claim can rest on | **None found for the specific "reason to believe"/"proof point" marketing sense.** General Arabic vocabulary for "proof"/"evidence" exists ("دليل", "إثبات", "برهان"), and Arabic rhetoric has a real classical distinction between "التصور" (conception) and "التصديق" (assent/belief) — but no Arabic marketing/advertising source was found using any of these, or a compound of them, as a named category for a campaign's supporting numbers/results/testimonials the way English marketing names "reasons to believe" or "proof points." Advertising-regulation sources (Saudi medical-device advertising rules) discuss the DUTY not to make unsubstantiated claims, but do not name the substantiating evidence itself as a category. | None | hbrarabic.com (عبء الإثبات — a legal, not marketing, sense; إثبات المفهوم — Proof of Concept, a different concept); no Arabic marketing source found naming "reason to believe"/"proof point", checked 2026-09-05 |
| **Boilerplate** (campaign message) | The standing "about the company" paragraph at the end of a press release or asset | **"نبذة عن الشركة"** (a brief about the company) — settled. Confirmed as the live, standard heading across multiple REAL Arabic-language press releases distributed on PRNewswire's own Arabic wire (prnewswire.com/ae/ar — a genuine Arabic press-release wire, exactly the source class this brief asked for), and explicitly described in Arabic press-release-writing guidance as "فقرة موجزة وثابتة تصف شركتك... تتكرر هذه الفقرة في جميع بياناتك الصحفية" (a concise, FIXED paragraph describing your company... repeated across all your press releases) — matching the English "boilerplate" concept exactly, both the content and the reuse-unchanged practice. | Settled (a real press-release wire's own live usage across multiple releases, plus explicit trade guidance describing the exact reuse convention) | site-search across prnewswire.com/ae/ar/news-releases/* (8 real live Arabic press releases using "نبذة عن" as a heading); thedar.ai/ar/blogs/how-to-write-a-successful-press-release (title/snippet, fetch blocked), checked 2026-09-05 |

## A podcast's parts (2026-12-25, for ADR 0238)

From sources read for ADR 0238 and ADR 0243; nothing here is composed.

| Part | Arabic | Where it stands |
|---|---|---|
| Intro | «المقدمة» | the opening of an Arabic script, as the video script's (ADR 0243 §2) |
| Topic | «محور», plural «محاور» | Thmanyah on *Sqrat*'s interviews, 2022-10-23: "معتمدًا على المحاور ذاتها التي عملنا على إعدادها" (`../reference/podcast-grounding-work-2026-09-25.md`, X2) |
| Section | «القسم» | the table above |
| Break | «فاصل», plural «الفواصل» | Thmanyah on sound in podcasts, 2022-08-21: "لحظات الصمت، والفواصل" (the same file, X5) |
| The episode | «الحلقة» | Thmanyah, 2022-08-07 and 2022-10-23: "إعداد حلقة", "بعد 100 حلقة" (the same file, X2, X3) |
| Outro | «الخاتمة» | the close of an Arabic script, as the video script's (ADR 0243 §2) |

No attested word was found for a sponsor read in the pass of 2026-09-25, or for the headings of a guest's page and of what a guest is told before a recording (two searches, 2026-12-25). A sponsor read has none; the others start as a first pass (row A12 of the owner's queue) and no delivery prints them as a label.

## Found along the way

- **The studio already ships a THIRD live form of "Hook," in a different context, that this
  pass had not been told about.** `packages/packs/src/deliverablesVocab.ts` (the Short's
  shot-list column vocabulary) sets `shortColumns.hook: 'جملة الجذب'` ("the attention-grabbing
  sentence") for the hook LINE column in a shot list — a real, live, well-formed Arabic phrase
  independently confirmed as genuinely in creator-education use for exactly this sense
  ("الهوك... جملة أو فقرة مثيرة للاهتمام يمكن استخدامها في أول جزء من المحتوى" — techtaswik.com).
  This means "Hook" now has THREE attested live forms across register: **الخطاف** (formal
  calque), **الهوك** (transliteration), and **جملة الجذب** (descriptive, creator-education
  register) — all real, none a studio invention, genuinely mixed rather than the studio's
  existing choice being wrong. Worth reconciling if the video-script Hook role label and the
  Short's shot-list Hook column are ever meant to read identically.
- **YouTube's official Arabic sponsorship vocabulary is richer than expected**: alongside
  "المحتوى المرتبط بعلامة تجارية", this pass found the official **"عروض الرعاية المالية"**
  (sponsorship offers, same help page) and the settings-page term **"الترويج المدفوع"** (paid
  promotion, the upload checkbox). None names the script segment itself, but all three are
  real, official strings worth having on file.
- **Arabic screenwriting has a genuine academic "turning point" vocabulary** ("نقطة التحول",
  "نقطة تحول أولى", "نقطة وسط"/midpoint) from classical three-act structure, sourced to an
  Arabic scriptwriting-fundamentals textbook (flla.univ-djelfa.dz) — useful well beyond this
  pass's narrow "Turn" question for any future dramatic-structure vocabulary need.
- **"المانشيت" (manchette) is a real, narrower Arabic journalism term** — a newspaper's
  front-page banner headline, distinct from "عنوان المقال" (an article's own title). A future
  "front page"/"cover" concept should reach for "المانشيت", not "العنوان" again — the same
  "one word, one thing" concern ADR 0039 already tracks.
- **Arabic rhetoric's classical التصور/التصديق (conception/assent) distinction** surfaced while
  searching for "proof point" — real and old, but not a marketing term, hence filed here.
- **X's own Arabic help center confirms "سلسلة تغريدات"** as the platform's own name for a
  thread, corroborating from an official source what creator blogs already showed.
- **Zawya and Mubasher are real, live Arabic-language business-news/press-release platforms**
  — source candidates for any future pass needing more press-release convention.

## What this pass could not answer

- **Cold open** — no Arabic term found at all, despite repeated targeted searches across
  Arabic film/TV terminology glossaries and screenwriting-fundamentals material. The concept
  (jumping into story before any setup or credits) does not appear to have a settled Arabic
  name; only the STRUCTURAL POSITION ("قبل التترات"/"قبل الجنريك", before the credits) is
  named, not the technique.
- **Point** (one thread post carrying one idea) — X's own Arabic UI and every Arabic
  thread-writing guide found calls every post in a thread simply "تغريدة" (a tweet); no source
  distinguishes a point-carrying post from any other post in a thread by name.
- **Proof** (a campaign's reason-to-believe/proof point) — no Arabic marketing or advertising
  source found names this concept as its own category. General "دليل"/"إثبات" vocabulary exists
  but was not found applied to this specific marketing sense anywhere.
- **Dek, article sense (standfirst)** — a real, different, well-established Arabic journalism
  term exists for something adjacent (الاستهلال, the embedded news lead) but nothing was found
  for the separate, distinctly-typeset subhead-under-the-headline this studio means. This is
  reported as a genuine gap, not a missed search: "الاستهلال" was checked carefully enough to
  be confident it names a different structural element (embedded in the body vs. printed
  between headline and body).
- Three rows landed as **Composition** rather than a hard None or Settled because this pass's
  own searches surfaced live, real, plausible Arabic phrasing (Context's "السياق", Payoff
  beat's "الحل", Closing ask's "عبارات الدعوة الختامية", Sponsor read's confirmed-parts
  composition, P.S.'s single blocked-fetch "ملحوظة لاحقة") without a second independent source
  repeating the exact same phrase as a named idiom — each is flagged in its own row with
  exactly what was and was not confirmed, so a reader can judge how much weight the phrase can
  bear.

## The parts of a post (ADR 0258)

**Provenance:** Opus 5.6 · subagent · 2026-12-26

A Campaign's posts brought eleven parts of their own. X's and Path Social's pages refused the fetch, so those rows rest on the page's own title in the search results.

| Part | Arabic | Confidence | Source, checked 2026-12-26 |
|---|---|---|---|
| Caption | الكابشن | Settled in use, a loanword | Canva's Arabic caption page, canva.com/ar_eg/ai-caption-generator ("كابشن") |
| Picture | الصورة | Settled | The same page ("صورة، أو ريلز، أو قصة") |
| Alt text | النص البديل | Settled | X's Arabic help, help.x.com/ar/using-x/how-to-use-alt-gif (title: "شارة النص البديل") |
| First comment | التعليق الأول | Good | Submagic's Arabic scheduler, submagic.co/ar/instagram-post-scheduler, from the search summary |
| Slide | الشريحة | Good | trymypost.com/ar/instagram/carousel and snshelper.com/ar/blog/instagram-carousel-ideas, from the search summary |
| Seen (a scene) | المشهد | Good | Kapwing's Arabic script page, kapwing.com/ar/ai/video-script-generator ("مشاهد الفيديو") |
| On screen | النص الظاهر على الشاشة | The studio's own | Already printed by the hand-off, `packages/packs/src/publishChrome.ts` |
| Said | ما يُقال | The studio's own | Already printed on a guest's sheet, `packages/packs/src/podcast.ts` |
| Shot | اللقطة | Good | `arabic-video-script-structure.md` F16 («اللقطة الافتتاحية», «لقطة مفاجئة»); the video's shot list prints it already |
| Story | القصة | Settled | Canva's page above («أو قصة») |
| To tap | الملصق | Good | Path Social's Arabic page on Instagram's stickers, pathsocial.com/ar (title: "Instagram الملصقات") |
| On the picture | النص على الصورة | Composition | No Arabic source named it. It follows the hand-off's "الكلمات التي تُكتب على الصورة المصغّرة" |
| Words | النص | Settled | An ordinary word |

## The parts of a creator's page (ADR 0258 point 19)

**Provenance:** Opus 5.6 · subagent · 2026-12-28

No Arabic template of a creator's brief was found: Influencer Hero's page at an Arabic address is in English, with "Key Messaging Points" and "Don'ts" (influencer-hero.com/ar/blogs/influencer-marketing-brief-template).

| Part | Arabic | Confidence | Source, checked 2026-12-28 |
|---|---|---|---|
| Message | الرسالة | Good | `brief-fields-and-document-to-form-import.md` («الرسالة الرئيسية»); the hand-off prints it already |
| Facts | الحقائق | Composition | An ordinary word |
| Not to say | ما لا يُقال | Composition | The other side of «ما يُقال», which a film's part has |
| Disclosure | التنويه | Good | Al Eqtisadiah on the Saudi rule, aleqt.com/2022/08/01/article_2363606.html («وجوب التنويه قبل الإعلان»), and the word that is seen is «إعلان» |
| Code | الكود | Settled in use, a loanword | «كود الخصم»: the search's own Arabic summary of Influencer Hero's page on discount codes |
