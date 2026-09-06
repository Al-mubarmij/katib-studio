# Real briefs and hand-off documents from named agencies and marketing teams

**Provenance:** claude-sonnet-5 · subagent · 2026-09-06

Brief: the owner's instruction of 2026-09-06 (find and download real briefs and hand-off documents from reputable agencies and marketing teams, MENA and global), under the method rules of reference/copywriting-studio/06-discovery-handoff.md. The files are in `real-briefs-and-hand-offs/` beside this entry.

## The question

Find, download and catalogue real documents from two ends of a copywriter's job: (1) what a named, reputable agency, brand, industry body or government actually gives a copywriter to start a job — creative briefs, campaign briefs, content briefs, localisation briefs — and (2) what a copywriter or studio actually hands off — copy decks, messaging frameworks, brand voice and style guides, UX writing guidelines, naming rationale, campaign toolkits, ad copy sheets, email and web copy documents. Both English and Arabic, both global and MENA. Every document had to be attributable to a named organisation; no anonymous templates, no content-farm pages.

## Method (where I looked, in which languages, what was refused or unreachable)

Searched in English and Arabic. I went after five kinds of source, in this order of trust: (a) a government's own published digital-service style guide (GOV.UK, the US General Services Administration's 18F, UAE federal bodies, Saudi ministries); (b) a large company's own published content or UX-writing style guide (Mailchimp, Atlassian, Google, Microsoft, Shopify, GitLab); (c) an official brand or campaign guideline released by the body that owns the event or mark (FIFA for Qatar 2022, UNICEF, UNDP); (d) an advertising trade body's own published brief guidance (the IPA, with BetterBriefs and Mark Ritson); (e) a live government procurement notice that carries a real marketing brief as its content (UK's Find a Tender service). I used WebSearch to find candidate URLs, WebFetch to check authorship before committing to a download, curl -L to fetch, and pdftotext -layout (or macOS's textutil for HTML pages) to pull the text out. Anything that asked for a login, payment, or an email address before showing the document was dropped and is listed under Honest gaps.

Two blocks I hit repeatedly: unicef.org's own web server refuses both curl and WebFetch with an HTTP 403 (a bot filter), even though the files are meant to be public; I recovered one of the two UNICEF PDFs I wanted through the Wayback Machine's cached copy and could not recover the other. Saudi Arabia's Digital Government Authority site (dga.gov.sa) sits behind Cloudflare's bot check and returned a challenge page instead of the PDF; that guideline is not in this catalogue. Several sites I expected to hold real briefs turned out to be JavaScript applications with no server-rendered text (Careem's brand.careem.com, Google's m3.material.io) — I could see the page's menu structure but not read its sentences without a browser, which this pass does not use; those are noted as partial findings, not full documents.

These are third-party documents, kept here only for study. Every file below is exactly as downloaded; nothing in it has been altered.

## Part A. What is given to the copywriter: the briefs

### D1. The IPA and BetterBriefs — "The Best Way for a Client to Brief an Agency"

- **Organisation:** The Institute of Practitioners in Advertising (IPA), the UK trade body for advertising, media and marketing communications agencies, written with BetterBriefs (Declan Farrell) and marketing professor Mark Ritson.
- **Title:** *The best way for a client to brief an agency*
- **Date/edition:** 2021 (BetterBriefs Project global and UK reports cited throughout are dated 2021).
- **What it is:** A best-practice guide with an embedded brief framework — not a fill-in form, but a named sequence of decisions a brief must make.
- **Language(s):** English.
- **URL:** https://ipa.co.uk/media/12118/the-best-way-for-a-client-to-brief-an-agency.pdf
- **File:** `ipa-betterbriefs--best-way-for-client-to-brief-agency.pdf` (extracted text: `ipa-betterbriefs--best-way-for-client-to-brief-agency.txt`)
- **Size:** 314,004 bytes. **SHA-256:** `5d02b858660590576305d6edd1e0655426a5fff25fce168e92f96eb251aa4fa9`
- **Licence/terms seen:** none stated on the document itself; published as a free download on the IPA's own site.
- **Why reputable:** the IPA is the UK's recognised advertising trade body; the guide is co-authored with a named marketing academic and cites the BetterBriefs Project's own primary research (survey data of marketers and agencies).
- **Confidence:** first-party seen (fetched directly from ipa.co.uk).
- **What it gives the copywriter (the document's own structure, in order):**
  1. *The importance of briefs* — why briefs matter, cites that "4 in 5 agencies believe marketers..." lack clear briefs.
  2. *Marketing strategy shapes briefs* — "One brief = one strategy" (a brief must choose ONE of: acquire new customers / upsell existing ones / increase purchase frequency — never more than one); "Build the backbone" (objectives, target audience and budget, described as intrinsically linked).
  3. *Writing briefs* — "Set linked objectives" split into three named types: **Commercial objectives** (sales, profit, cost savings), **Behavioural objectives** (the concrete action wanted: sign up, download, add to basket, quit a habit), **Attitudinal objectives** (the shift in thinking or feeling needed to trigger the behaviour); "Target the right people" (a target audience must be meaningfully different from the general population, big enough to hit the objective, and one the brand has a right to win); "Marry the message with the proof points" (one single-minded message, not a tagline, backed only by relevant proof points — "not a shopping list"); "Align on evaluation" (agree up front which brief — client's or creative's — will be used to judge the work, and write the assessment criteria into it).
  4. *Tips* — use simple words, keep the brief brief (put extra detail in an appendix), write and re-write, "insightful > insight", there's no fixed order to fill a brief in, don't prescribe the solution, "scrum not relay race" (involve the agency before the brief is final).
  5. *Briefing the brief* — how the brief should be delivered, not just written.
- **What it hands off:** nothing — this is a guide for the client side of the relationship, so it belongs entirely to Part A.
- **Not already in the studio's plan:** Part 5 has a Message canvas and a Rule-of-One header (reader/idea/promise/ask) but nothing that names the **three-way split of objectives** (commercial / behavioural / attitudinal) as separate, linked fields, and nothing that models "one brief = one strategy" as a hard constraint the writer must choose between rather than a field to fill in. The "align on evaluation" idea — writing the criteria the work will be judged against INTO the brief itself, before the work starts — is also not in Part 5's brief step (Step 0).

### D2. UAE Telecommunications and Digital Government Regulatory Authority — the "Topic Brief" inside the Digital Participation Guidelines & Playbook

- **Organisation:** UAE Telecommunications and Digital Government Regulatory Authority (TDRA), the UAE federal regulator that runs Digital Government (DGOV) policy for all UAE federal government entities.
- **Title:** *D4: Digital Participation Guidelines & Playbook 2023*
- **Date/edition:** 2023.
- **What it is:** A federal government playbook whose section 2 defines a required brief template (the "Topic Brief") that every UAE federal entity must complete before running any public consultation campaign, plus a full campaign lifecycle and reusable campaign material templates.
- **Language(s):** English.
- **URL:** https://dgov.tdra.gov.ae/-/media/dgov/pdfs/publications/digital-participation-guidelines-and-playbook---en.pdf
- **File:** `uae-tdra--digital-participation-guidelines-playbook-2023.pdf` (text: `...2023.txt`)
- **Size:** 2,210,950 bytes. **SHA-256:** `039d7522a08afc4e20b30242750092d77cc4225c3ee7cb1b8d7287f311dd1452`
- **Licence/terms seen:** none stated; published directly by TDRA as an official federal guideline.
- **Why reputable:** TDRA is the UAE's federal digital-government regulator; this is the standing document every UAE federal entity is told to follow.
- **Confidence:** first-party seen.
- **What it gives the copywriter (the "Topic Brief", the document's own required-field list, verbatim):**
  - Name of the Campaign
  - Campaign Type
  - Owner
  - Targeted Sector
  - Starting Date
  - Finish Date
  - Description
  - Details and Goals of the Campaign
  - Expected Outcomes

  The document also describes a nine-step **campaign lifecycle** the Topic Brief feeds into: identify the topic → secure executive approval of the Topic Brief → prepare the campaign material (from named templates in its section 4) → publish and promote (with a stated communication plan covering social media, email and traditional media) → run the consultation → evaluate → report the results (naming what the report must state: the Topic Brief and campaign outline, a summary of participant views, and a report on outcomes including how the input was used) → implement changes → review.
- **What it hands off:** Section 4, "Digital Participation Playbook" (from page 20), holds named **campaign material templates** and a separate **Campaign Image Standards** section (page 37) plus **Compliance and Acceptance Criteria for Digital Participation Campaigns on Sharik** (the UAE's public consultation platform) as an appendix.
- **Not already in the studio's plan:** the studio's brief (Part 5 Step 0) does not carry a distinct "Campaign Type" field or an explicit "Expected Outcomes" field separate from the objective. More notably, the studio has no instrument for the **post-campaign report structure** this document requires (what happened, a summary of audience response, how input was used) — Part 5's proof ledger and coverage bar track claims and pillars during writing, not a closing report of what a finished campaign did.

### D3. MENA Effie Awards — 2022 Entry Kit

- **Organisation:** Effie Worldwide's MENA chapter (MENA Effie Awards), run by MediaquestCorp; Effie Worldwide is the global body behind the Effie Awards, the advertising industry's own effectiveness awards (founded 1968).
- **Title:** *2022 Entry Kit — Awarding Ideas That Work*
- **Date/edition:** 2022.
- **What it is:** The rulebook and required write-up structure that a brand or agency must fill in to enter a real campaign for judging. It is written from the same discipline as a brief, in reverse: it forces the entrant to state the challenge, the insight, the strategy and the results in named, scored sections.
- **Language(s):** English.
- **URL:** https://menaeffie.com/wp-content/uploads/2022/04/MENA-Effie-2022-Entry-Kit.pdf
- **File:** `mena-effie--2022-entry-kit.pdf` (text: `mena-effie--2022-entry-kit.txt`)
- **Size:** 710,073 bytes. **SHA-256:** `5f71cade71f420a9fd2b7519c3483140ecde8f1a6f562996d7b7019ec344e950`
- **Licence/terms seen:** none stated; this is the entry kit MENA Effie itself publishes for entrants.
- **Why reputable:** Effie is the advertising industry's own named effectiveness-award body, running in the MENA region since 2011; entries are judged by working strategists and creatives from the region.
- **Confidence:** first-party seen.
- **What it gives the copywriter/strategist (the document's own scored write-up sections, verbatim, with their share of the score):**
  1. **Scoring Section 1: Challenge, Context & Objectives (23.3%)** — the judges must be given the industry-category context and the objectives the work was set against.
  2. **Scoring Section 2: Insights & Strategic Idea (23.3%)** — "craft a real insight... not just an observation, data point or an expected statement about the target audience", and the strategic idea born from it.
  3. **Scoring Section 3: Bringing the Strategy & Idea to Life (23.3%)** — the creative AND media strategy together, tied explicitly back to the audience and the strategy chosen.
  4. **Scoring Section 4: Results (30%)** — results in context (category and prior year), tied explicitly back to the objectives in Section 1; the kit warns judges will penalise objectives that look retrofitted to match results.
  A stated house rule sits underneath these: "Be transparent with the results... Don't try to fake it and write objectives to meet existing results. We can tell." Also specified: no results of any kind may appear in the accompanying creative reel — results belong only in the written case.
- **What it hands off:** nothing new beyond the write-up itself.
- **Not already in the studio's plan:** Part 5's proof ledger tracks claim-to-proof links inside a job; it has no instrument that ties a FINISHED campaign's results back to its original objectives as a closing, scored exercise, and nothing that separates "creative strategy" from "media strategy" as two things a single write-up must cover together.

### D4. MENA Effie Awards — 2024 Categories

- **Organisation:** MENA Effie Awards (MediaquestCorp), companion document to D3.
- **Title:** *MENA Effie 2024 Categories*
- **Date/edition:** 2024.
- **What it is:** The category definitions entrants must read before writing their case, since MENA Effie explicitly judges "based on effectiveness within the entered category" and marks down entries not tailored to their category.
- **Language(s):** English.
- **URL:** https://menaeffie.com/wp-content/uploads/2024/05/MENA-Effie-2024-Categories.pdf
- **File:** `mena-effie--2024-categories.pdf` (text: `mena-effie--2024-categories.txt`)
- **Size:** 3,511,561 bytes. **SHA-256:** `2d5e7cbf04a3cb4bd0d3d933803bb532680ea4e7b357fb74522bcb112d55416f`
- **Licence/terms seen:** none stated.
- **Why reputable:** same body as D3.
- **Confidence:** first-party seen.
- **What it gives the copywriter:** a named list of business/industry categories (e.g. Sustained Success, Performance Marketing) each with its own entry-form variant and eligibility window, that a case must be matched against before it is written up.
- **What it hands off:** nothing beyond the category rules.
- **Already in the studio's plan / not planned:** categories-as-data matches the studio's own rule that formats and packs are data (ADR 0002), but the studio has no instrument comparable to "which named category does this campaign's story fit" as a pre-write check.

### D5. University of Liverpool (Civic Data Cooperative) — Marketing Campaign and Graphic Design Support Brief

- **Organisation:** University of Liverpool, publishing on behalf of its Civic Data Cooperative project, through the UK Government's own procurement platform.
- **Title:** *Marketing Campaign and Graphic Design Support Brief* (Find a Tender notice 2025/S 000-019167)
- **Date/edition:** published 6 May 2025.
- **What it is:** A live public-sector procurement notice whose body IS a real, named marketing campaign brief — the scope, budget, dates and deliverables an agency would be hired against.
- **Language(s):** English.
- **URL:** https://www.find-tender.service.gov.uk/Notice/019167-2025/PDF
- **File:** `uk-univ-liverpool--marketing-campaign-brief-tender.pdf` (text: `...tender.txt`)
- **Size:** 107,075 bytes. **SHA-256:** `c7b4d551961760c3c76dff6c74ec66e92113151788d567db10e598ac180b518b`
- **Licence/terms seen:** none stated on the notice itself; hosted on the UK Government's Find a Tender service (the statutory successor to Contracts Finder under the Procurement Act 2023).
- **Why reputable:** a named UK university, publishing through the UK Government's own statutory procurement platform — this is as first-party as a real client brief gets short of being inside an agency's own files.
- **Confidence:** first-party seen.
- **What it gives the copywriter (the notice's own fields, in order):**
  - Reference (2025/05/FT)
  - Description — "The Civic Data Cooperative is seeking a proposal and quotes for marketing and graphic design support on a series of projects as we head towards wrapping up our core operations in 2026... we would like to produce a series of legacy reports and a public-facing campaign about data stewardship in the Liverpool City Region."
  - Total value (estimated): £80,000 including VAT
  - Contract dates (estimated): 20 May 2025 to 1 February 2026 (8 months, 13 days)
  - Main procurement category and CPV classifications
  - A note that a fuller RFQ document (with per-lot contract dates) sits behind the notice.
- **What it hands off:** nothing; this is the client-to-agency side only.
- **Not already in the studio's plan:** the studio's brief (Part 5 Step 0) has no field for a stated **budget ceiling** or **contract/engagement dates** as distinct from the campaign's own deadline — a real client brief carries the commercial envelope (money, procurement dates) alongside the creative one.

## Part B. What is handed off: decks, guides, frameworks, sheets

### D6. Saudi Aramco — Arabic Editorial Style Guide (دليل التحرير العربي لأرامكو السعودية)

- **Organisation:** Saudi Arabian Oil Company (Saudi Aramco), the Saudi state oil company, one of the largest companies in the world.
- **Title:** دليل التحرير العربي لأرامكو السعودية (*Saudi Aramco's Arabic Editorial Guide*)
- **Date/edition:** 2nd edition, May 2019. ISBN 978-1-64316-653-7.
- **What it is:** A full Arabic house style manual: identity and values, editorial forms and templates, general rules (numbers, dates, currency, units), connectives, punctuation, and an extensive glossary of common Arabic usage errors with the company's preferred alternative.
- **Language(s):** Arabic.
- **URL:** https://www.aramco.com/-/media/publications/books/arabic_style-guide-v-3.pdf
- **File:** `saudi-aramco--arabic-style-guide-v3.pdf` (text: `saudi-aramco--arabic-style-guide-v3.txt`)
- **Size:** 850,122 bytes. **SHA-256:** `c8f867dde30b30f89bbcc03cae041c276def9042a57f5672bb278ea3580cbeb6`
- **Licence/terms seen:** "© جميع الحقوق محفوظة 2019" (all rights reserved 2019), printed with its own ISBN.
- **Why reputable:** Saudi Aramco is a named, globally known company publishing its own editorial identity manual under its own imprint (production: "قسم النشر - دائرة شؤون أرامكو السعودية" — the Publishing Department, Saudi Aramco Affairs).
- **Confidence:** first-party seen (this required Anthropic's own WebFetch to reach; direct curl from this machine was refused by the site).
- **What it hands off (the guide's own chapter structure, translated, in order):**
  - **مدخل (Introduction)**
  - **الهوية الخاصة (Our own identity):** قيم أرامكو السعودية (Aramco's values), قيمنا الإعلامية (our media values), لغة أرامكو السعودية (Aramco's language), أسلوب أرامكو السعودية (Aramco's style)
  - **أوعية التحرير والنشر (Editorial and publishing forms), with named press templates:** الخبر (the news item), التقرير (the report), التحقيق أو القضية (the investigation/feature), الحوار واللقاء (the interview), الملف الصحفي (the press kit), القصص الصحفية (press stories), مصادر المعلومات (sourcing), حقوق الملكية الفكرية (IP rights), مفاتيح الإخبار (news leads), الإخبار المجرد (plain reporting)
  - **ضوابط عامة (general rules):** alphabetical/numeral ordering, paragraph numbering, numbers/decimals/thousands separators, dates, time, months, currency, units of measurement
  - An extensive, page-referenced glossary of correct-vs-common-error Arabic word pairs (e.g. مدراء vs مديرون, أن vs إن after a verb of speech), organised for lookup, not narrative reading
  - **أدوات الربط (connectives):** types of connective, coordinating connectives, sequence/continuation connectives
  - العدد والمعدود (numbers and the nouns they count) — a genuine Arabic-specific grammatical rule (number/gender agreement) with no English equivalent
  - علامات الترقيم (punctuation marks)
  - An alphabetised keyword index at the back, by design (the guide states explicitly that it is built to be looked up, not read start to end)
- **Already in the studio's plan / not planned:** the studio's Arabic strip (Part 5 §4.4) checks whether an Arabic section has had "its second write" and whether a pair still agrees; it does not hold a lookup table of specific correct/common-error word pairs the way this guide does, and it has no instrument for the number/noun-agreement rule at all. The named press templates (news item, report, feature, interview, press kit) are close to the studio's asset types but are not modelled as a distinct "press form" family.

### D7. Saudi Ministry of Health — Editorial Identity: Media Editorial Guide (الهوية التحريرية - دليل التحرير الإعلامي)

- **Organisation:** Saudi Arabia's Ministry of Health (MOH).
- **Title:** الهوية التحريرية - دليل التحرير الإعلامي (*Editorial Identity — Media Editorial Guide*)
- **Date/edition:** September 2021.
- **What it is:** A full government editorial and media-conduct guide, from press-release formats through spokesperson conduct to a flag-handling protocol.
- **Language(s):** Arabic.
- **URL:** https://momah.gov.sa/sites/default/files/2021-11/MOH-Media%20Editorial%20Guidelines.pdf
- **File:** `saudi-moh--media-editorial-guidelines-ar.pdf` (text: `saudi-moh--media-editorial-guidelines-ar.txt`)
- **Size:** 3,422,460 bytes. **SHA-256:** `a4b078ccd6af2373af701d4142203f78ed51e70911ef29026df4d6a5fadcb646`
- **Licence/terms seen:** none stated; published directly by the Ministry.
- **Why reputable:** a Saudi government ministry's own official guide, hosted on its own domain.
- **Confidence:** first-party seen.
- **What it hands off (the guide's own six chapters, verbatim, translated):**
  1. **الفصل الأول: الإطار العام للتواصل (General framework of communication)** — قيمنا (our values), منطلقات خطابنا الإعلامي (the foundations of our media discourse), الرسائل الاتصالية (communication messages), خصائص رسائلنا الإعلامية (the traits of our media messages), قياس ردود الأفعال (measuring reactions)
  2. **الفصل الثاني: أدوات التحرير الإعلامي (Media editorial tools)** — البيان الصحفي (the **press statement** format), البيان/التوضيح الصحفي العاجل (the urgent statement/clarification), التقرير الصحفي (the press report), العنوان (the headline), الرد/التوضيح الصحفي (the press response/clarification), أمور تسترعي الانتباه (things to watch for), الترجمة (translation), أفعال القول (reporting verbs), الكلمات الزائدة (redundant words), اكتب ولا تكتب (write this, not that — a do/don't word list)
  3. **الفصل الثالث: أدوات إعلامية مساعدة (Supporting media tools)** — المؤتمر الصحفي (the press conference), الملفات الإعلامية (media kits), المتحدث الرسمي (the official spokesperson) with its own do's list, المقابلات الإعلامية (media interviews), الكلمات والخطب (speeches), نصائح مهمة في المقابلة (interview tips), **نقاط الحديث (talking points)**, سياسة الظهور الإعلامي (the media-appearance policy), سياسة الظهور غير الرسمي الإعلامي (the unofficial-appearance policy)
  4. **الفصل الرابع: التواصل الاجتماعي (Social media)** — platforms, infographics, "pixel" (tracking), motion graphics
  5. **الفصل الخامس: لغة الجسد (Body language)**
  6. **الفصل السادس: بروتوكول العلم السعودي (Saudi flag protocol)**
- **Already in the studio's plan / not planned:** this is a genuine, named **press-release/press-statement format** (the brief explicitly asked for these) and a **talking points** format — neither is modelled in Part 5, which stops at the copy deck and does not carry a spokesperson or talking-points instrument at all. Chapters 5 and 6 (body language, flag protocol) sit outside anything a writing studio would hold and are noted only as evidence of how far a real "editorial identity" document reaches beyond text.

### D8. UAE Federal Government (Ministry of Industry and Advanced Technology) — Visual Identity Guide for Federal Entities (دليل الهوية المرئية للجهات الاتحادية)

- **Organisation:** The Ministry of Industry and Advanced Technology (MOIAT), publishing the UAE federal government's own shared visual identity guide.
- **Title:** دليل الهوية المرئية للجهات الاتحادية بحكومة الإمارات العربية المتحدة (*Visual Identity Guide for the Federal Entities of the UAE Government*)
- **Date/edition:** covers updates from 2015–2019 plus later additions (a national flag guide, professional ID cards, electronic signature, and more, added afterward).
- **What it is:** The single shared brand book every UAE federal entity must apply its identity through.
- **Language(s):** Arabic.
- **URL:** https://www.moiat.gov.ae/-/media/site/moiat/media-kit/uae-gov_guidelines_arabic_updated.ashx
- **File:** `uae-federal-govt--visual-identity-guidelines-ar.pdf` (text: `...ar.txt`)
- **Size:** 1,205,880 bytes. **SHA-256:** `5c5253b441a3c94d8b75c1aeb2adccab5bbced5c7f8103fb3a0b853b78bd766a`
- **Licence/terms seen:** none stated; published on a UAE federal ministry's own domain.
- **Why reputable:** a UAE federal ministry's own official visual identity guide, the same one referenced by the UAE's dedicated visual-identity portal (vig.gmo.gov.ae).
- **Confidence:** first-party seen.
- **What it hands off (named sections and applications, translated):** the national flag guide, official photography rules, MOU-signing layouts, event pavilions, temporary flags and banners, secondary colour palette (e.g. "Sapphire Blue", HEX #285AA5), professional ID card design, electronic signature format, certificate design, logo partnership and event-sponsorship rules, advertisement rules, gifts and souvenirs, vehicle stickers, media-interview backdrops, and named special standards for: a Minister of State, federal entities under a ministry, national programmes, permanent federal councils, temporary federal councils, and federal committees.
- **Already in the studio's plan / not planned:** the studio's plan does not model an organisation-wide "which sub-entity gets which visual variant" rule set (a Minister of State's materials differ from a federal committee's) — Part 5 treats a client/brand as one identity, not a hierarchy of identities under one shared system, which is how a real government or large group actually works.

### D9. UNDP — Editorial Style Manual

- **Organisation:** United Nations Development Programme (UNDP), Communications Cluster, Bureau for External Relations and Advocacy.
- **Title:** *UNDP Editorial Style Manual*
- **Date/edition:** last updated January 2014.
- **What it is:** A full grammar-and-usage style manual for everything UNDP publishes: publications, speeches, press releases, social media, and photo captions.
- **Language(s):** English.
- **URL:** https://procurement-notices.undp.org/view_file.cfm?doc_id=49649
- **File:** `undp--editorial-style-manual.pdf` (text: `undp--editorial-style-manual.txt`)
- **Size:** 625,380 bytes. **SHA-256:** `9f6813d2eb3285e47d397944f62454ee5518d94edb933fea3d1c5eb5c34e2e28`
- **Licence/terms seen:** none stated as a licence; the manual names its own key resources (the UN Editorial Manual, the UNDP Brand Manual, UNDP's Guidelines for Photography, UNAIDS HIV/AIDS terminology, and UNICEF's own reporting guidelines to protect children) as the wider toolkit it sits inside.
- **Why reputable:** a named UN agency's own communications office, publishing through UNDP's own procurement portal.
- **Confidence:** first-party seen.
- **What it hands off (table of contents, in order):** Abbreviations and Acronyms; Capitalization; Formatting a Document (font, sentences, paragraphs, chapter headings, subheadings, lists, references and bibliographies, footnotes vs endnotes); Grammar (among/between, that/which, less/fewer, omitting needless words, overused words and phrases); Names (of countries, permissible abbreviations, alphabetisation, disputed territories, styles of address, names of persons); Numbers (words vs figures, ordinals, millions/billions/trillions, currency, time of day, dates, collective dates, decades, centuries, percentages, ranges, fractions).
- **Already in the studio's plan / not planned:** this is a conventional style manual; its named-resource list is the interesting finding — it points at a **brand manual, a photography guide, and a subject-specific terminology guide (HIV/AIDS)** as siblings of the style manual, none of which the studio's plan treats as separate, linked instruments the way UNDP does.

### D10. UNICEF — Brand Book and Brand Manual, Version 3.1 (Jordan Country Office copy)

- **Organisation:** UNICEF (United Nations Children's Fund), Brand Section, Division of Communication.
- **Title:** *UNICEF Brand Book and Brand Manual, Version 3.1*
- **Date/edition:** version 3.1 (undated on the cover; distributed as Annex G of a UNICEF Jordan procurement package).
- **What it is:** UNICEF's full global brand book: strategy, visual system, and a section on carrying the brand into fundraising and communication, including tone of voice.
- **Language(s):** English.
- **URL:** https://www.unicef.org/jordan/media/7166/file/ANNEX_G_-_Brand_book_V3.1.pdf (unicef.org itself refused both curl and WebFetch with HTTP 403; recovered via the Wayback Machine's cached copy: http://web.archive.org/web/20260114234709/https://www.unicef.org/jordan/media/7166/file/ANNEX_G_-_Brand_book_V3.1.pdf)
- **File:** `unicef-jordan--brand-book-manual-v3.1.pdf` (text: `...v3.1.txt`)
- **Size:** 5,705,617 bytes. **SHA-256:** `311c7a32f3a2e331c2ffc7341f28e4111e1686885333227c313e97724f7bf16b`
- **Licence/terms seen:** the document itself instructs how to apply a copyright notice and credit line to UNICEF photography (e.g. "© UNICEF/UN062441/LeMoyne") but states no licence for the manual itself; it names a Brand Help Desk (brand@unicef.org) as the contact for use questions.
- **Why reputable:** UNICEF's own Brand Section, distributed as an official annex to a UNICEF country-office procurement document — a genuine internal brand manual, not a marketing sample.
- **Confidence:** first-party documented (reached only through an archived copy, not UNICEF's live server, so I cannot confirm this is still the current live version, though nothing suggests it changed).
- **What it hands off (table of contents, verbatim):**
  - **Our brand:** For every child; Our story | Who we are; Our brand defined | What we do; Why a new brand strategy?; More than a tag line; Our brand principles
  - **Graphic visual guide:** Iconic brand identity elements; Logo; Colour; Fonts; Brand statement; Symbolism; Dos and don'ts; Photography; Video; Social media; Web; Publications; Graphic resources; Presentations and stationery; Branded material and signage; Campaigns
  - **How to convey our brand in fundraising and communication:** Expressing our organizational values; **Tone of voice**; Articulating our key characteristics
- **Already in the studio's plan / not planned:** Part 5's line bench holds a brand's canonical sentences; it has no equivalent to "More than a tagline" as its own named section arguing why a single tagline is not enough, and no instrument that ties tone of voice explicitly to a stated PURPOSE (fundraising and communication) rather than treating tone as a fixed, purpose-free trait.

### D11. FIFA — Media and Marketing Regulations for the FIFA World Cup Qatar 2022

- **Organisation:** Fédération Internationale de Football Association (FIFA).
- **Title:** *Media and Marketing Regulations for the FIFA World Cup Qatar 2022*
- **Date/edition:** adopted ahead of the 2022 tournament (Qatar, the first FIFA World Cup held in the Arab world).
- **What it is:** The binding rulebook that governs how Participating Member Associations (PMAs) and their commercial partners may use FIFA's commercial rights and assets in marketing.
- **Language(s):** English.
- **URL:** https://digitalhub.fifa.com/m/db2c1519b4f0824/original/FIFA-World-Cup-Qatar-2022-_Media-and-Marketing-Regulations_EN_FINAL.pdf
- **File:** `fifa--world-cup-qatar-2022-media-marketing-regulations.pdf` (text: `...regulations.txt`)
- **Size:** 1,176,736 bytes. **SHA-256:** `0518c5db576f3def1c2e949c10132079b66c191b5cea4322da3b674f4e4a89d9`
- **Licence/terms seen:** none stated as an open licence; this is FIFA's own binding regulation, hosted on FIFA's official digital asset hub.
- **Why reputable:** FIFA's own official document, hosted on its own digitalhub.fifa.com domain.
- **Confidence:** first-party seen.
- **What it hands off (structure, verbatim numbering):** 1. Introduction; 2. Commercial Rights; 3. Appendices — Appendix A (Marketing), Appendix B (Content), Appendix C (FIFA World Cup Qatar 2022 Winner's Trophy) — with numbered marketing sub-sections including 3.1 PMA Signage and visibility, 3.2 Promotional Activities, 3.3 Food and Beverage, 3.4 Merchandise Promotions, 3.5 Ticket Sales and Promotions, 3.6 Third-Party Media Activities, and named apparel/equipment rules (4.1 Playing Apparel through 6.1 Vehicles).
- **Already in the studio's plan / not planned:** the studio's mandatories strip tracks a brief's "must-say / must-not-say" list per asset; it is not built to hold a THIRD PARTY's rights document (rules a writer must follow that came from someone other than the client) as its own linked, checkable source — every mandatory in Part 5 currently comes from the job's own brief, not from an external rights holder.

### D12. FIFA — Intellectual Property Guidelines (FIFA World Cup Qatar 2022)

- **Organisation:** FIFA.
- **Title:** *FIFA Intellectual Property Guidelines*
- **Date/edition:** June 2022, version 6.0.
- **What it is:** The public-facing companion to D11 — a plain-language guide (aimed at brands who are NOT official sponsors) on what they may and may not say or show about the tournament without creating an unauthorised association.
- **Language(s):** English (with the tournament's own Arabic slogan reproduced: "عالوعد", alongside the English "NOW IS ALL™").
- **URL:** https://digitalhub.fifa.com/m/6c082ee6ab7bc802/original/FIFA-World-Cup-Qatar-2022_IP-Guidelines_EN.pdf
- **File:** `fifa--world-cup-qatar-2022-ip-guidelines.pdf` (text: `...ip-guidelines.txt`)
- **Size:** 5,253,943 bytes. **SHA-256:** `35c92a33172271230ed97a767b4e3b2d882e8c3b82886bcdbea2b7c4ba022102`
- **Licence/terms seen:** none stated; FIFA's own official guide.
- **Why reputable:** same as D11.
- **Confidence:** first-party seen.
- **What it hands off (contents, verbatim):** 1. Introduction; 2. Official Intellectual Property; 3. Importance of Protecting the Tournament Brand; 4. FIFA Rights Holders; 5. How to Celebrate Without Creating an Unauthorised Association; 6. Information for the Media; 7. Examples of Use; 8. Contact Information and How to Get Involved.
- **Already in the studio's plan / not planned:** section 5, "how to celebrate without creating an unauthorised association", is a genuinely useful named pattern (permitted goodwill messaging vs. implied sponsorship) that has no equivalent anywhere in the studio's mandatories or findings — it is a THIRD kind of constraint, next to "must say" and "must not say": **"may reference, but only this way."**

### D13. GOV.UK — the A to Z style guide

- **Organisation:** UK Government Digital Service (GDS), part of the Government Communication Service.
- **Title:** *A to Z style guide*
- **Date/edition:** live, continuously maintained page (checked 2026-09-06).
- **What it is:** The word-by-word style ruling every UK government department must follow when writing for GOV.UK.
- **Language(s):** English.
- **URL:** https://guidance.publishing.service.gov.uk/writing-to-gov-uk-standards/style-guides/a-to-z-style-guide/
- **Files:** `govuk--a-to-z-style-guide.html` and `govuk--a-to-z-style-guide.txt`
- **Size:** 169,967 bytes (HTML) / 71,486 bytes (text). **SHA-256 (HTML):** `6ac13ab48343c9f7848c91eefcebf5cc1a558dba3e53bb6dc880456ef14ebe24`
- **Licence/terms seen:** "All content is available under the Open Government Licence v3.0, except where otherwise stated. © Crown copyright."
- **Why reputable:** GOV.UK's own Government Digital Service, the standard every UK government website is required to follow.
- **Confidence:** first-party seen.
- **What it hands off:** an alphabetised list of specific words and phrases with a ruling on each (spelling, hyphenation, capitalisation, whether to use the word at all) — the same shape as Aramco's error-pair glossary (D6) but in English and for a government audience.
- **Already in the studio's plan / not planned:** the studio has a forbidden/required-terms check (grounded already in the corpus, `forbidden-and-required-terms-in-writing-tools.md`) but that check is scoped to a BRIEF's own mandatories; GOV.UK's A-Z list is an ORGANISATION-WIDE standing list that sits above any single brief and applies to every document — a second tier of term rules the studio's plan does not currently separate out.

### D14. GOV.UK — Writing guidelines (Writing for GOV.UK)

- **Organisation:** UK Government Digital Service, same publisher as D13.
- **Title:** *Writing guidelines* (part of "Writing to GOV.UK standards")
- **Date/edition:** live page, checked 2026-09-06.
- **What it is:** The structural and tone guidance that sits above the word-list (D13): how to write content that meets user needs.
- **Language(s):** English.
- **URL:** https://guidance.publishing.service.gov.uk/writing-to-gov-uk-standards/writing-guidelines/
- **Files:** `govuk--writing-for-gov-uk.html` and `govuk--writing-for-gov-uk.txt`
- **Size:** 23,851 bytes (HTML) / 1,456 bytes (text). **SHA-256 (HTML):** `8312b951176be665fc927848574450b0ba149653ee02bfa8401125b763770037`
- **Licence/terms seen:** same Open Government Licence v3.0 / Crown copyright statement as D13.
- **Why reputable:** same as D13.
- **Confidence:** first-party seen.
- **What it hands off (the page's own list of sub-guides):** Write content to meet user needs; Create a clear structure for your content; Use clear language; Use the right tone; Write effective links; Write clear titles; Write clear summaries; Write change notes.
- **Already in the studio's plan / not planned:** "Write change notes" is worth flagging directly — Part 5's hand-off deck already carries "what changed since the last version as plain facts plus the writer's one sentence" (Step 11), so this is a genuine confirmation, not a gap: a real, named government content team keeps change notes as their own distinct, published writing skill, the same way the studio's plan already treats them.

### D15. 18F (US General Services Administration) — Content Guide

- **Organisation:** 18F, the US federal government's digital consultancy inside the General Services Administration (GSA).
- **Title:** *18F Content Guide*
- **Date/edition:** maintained on GitHub; downloaded 2026-09-06 (repository `18F/content-guide`, branch `master`).
- **What it is:** 18F's own content style guide for anything written on behalf of a US government digital-service team.
- **Language(s):** English.
- **URL:** https://github.com/18F/content-guide (archive fetched: https://github.com/18F/content-guide/archive/refs/heads/master.zip)
- **Files:** `18f--content-guide-repo.zip` (the repository as downloaded) and `18f--content-guide-repo.txt` (every page's Markdown source concatenated in reading order)
- **Size:** 38,496 bytes (zip) / 18,520 bytes (text). **SHA-256 (zip):** `0bc3aa6a5e6449ceb540d5f1c2a9731f464ec04ca0e22a75c2a8164a42577c2d`
- **Licence/terms seen:** CC0 1.0 Universal (public domain dedication) — stated explicitly in the repository's own `LICENSE.md`: "As a work of the United States Government, this project is in the public domain within the United States... we waive copyright and related rights in the work worldwide."
- **Why reputable:** 18F is a named unit of the US federal government (GSA); the guide is its own published standard, not a third party's summary of it.
- **Confidence:** first-party seen.
- **What it hands off (its own page list, in order):** Acronyms; Address the user; Avoid duplication; Be concise; Capitalization; Conscious style; FAQs; Legal and technical content; Optimize headings and titles; Plain language; Punctuation; References; Specific words and phrases; Use active voice.
- **Already in the studio's plan / not planned:** "Avoid duplication" as its own named page is a genuine, real precedent for a rule the studio's plan states only as an aside in §4.2's findings list (duplicate H1s); 18F treats it as a first-class writing rule in its own right, which supports promoting it rather than leaving it a side-effect of the heading check.

### D16. Mailchimp — Content Style Guide

- **Organisation:** Mailchimp (Intuit Mailchimp), the email marketing platform.
- **Title:** *Mailchimp Content Style Guide*
- **Date/edition:** maintained on GitHub; downloaded 2026-09-06 (repository `mailchimp/content-style-guide`, branch `master`).
- **What it is:** Mailchimp's own published house style guide, explicitly written to be reused by other teams' content and communications work, not just Mailchimp's own.
- **Language(s):** English.
- **URL:** https://github.com/mailchimp/content-style-guide (archive fetched: https://github.com/mailchimp/content-style-guide/archive/refs/heads/master.zip)
- **Files:** `mailchimp--content-style-guide-repo.zip` and `mailchimp--content-style-guide-repo.txt` (pages concatenated in numbered order)
- **Size:** 49,268 bytes (zip) / 86,066 bytes (text). **SHA-256 (zip):** `e756d48480d21a698d6098d549b310edb1d212e3793f7631d160a33ec1c0e0f0`
- **Licence/terms seen:** Creative Commons Attribution-NonCommercial 4.0 International (CC BY-NC 4.0), stated in the repository's own `LICENSE.md`.
- **Why reputable:** Mailchimp's own published guide, on its own GitHub organisation account.
- **Confidence:** first-party seen.
- **What it hands off (its own numbered sections, verbatim):** 00 Index; 01 Writing Principles; 02 Voice and Tone; 03 Writing About Mailchimp; 04 Writing About People; 05 Grammar and Mechanics; 06 Web Elements; 08 Writing Educational Content; 09 Writing Legal Content; **10 Writing Email Newsletters**; 11 Writing for Social Media; 12 Writing for Accessibility; **13 Writing for Translation**; 14 Creating Structured Content; 15 Copyright and Trademarks; 16 Word List; 18 TL;DR.
- **Already in the studio's plan / not planned:** two of Mailchimp's named chapters are direct hits on the studio's own plan (its email sequence builder, Part 5 Step 7, and its Arabic strip) — real confirmation the studio picked real categories. But "Writing About People" as its OWN named chapter (age, disability, gender, race, and similar language, kept separate from general voice-and-tone) is not modelled anywhere in Part 5; the studio's plan currently folds this kind of guidance into general craft, not a standing, checkable category of its own.

### D17. GitLab — The GitLab Content Style Guide

- **Organisation:** GitLab Inc., publishing its entire company handbook in the open.
- **Title:** *The GitLab Content Style Guide*
- **Date/edition:** live handbook page; checked 2026-09-06 (page states "Last modified August 27, 2026").
- **What it is:** GitLab's voice, tone, grammar, punctuation and formatting rules for anyone creating content on GitLab's behalf.
- **Language(s):** English.
- **URL:** https://handbook.gitlab.com/handbook/marketing/brand-and-product-marketing/brand/content-style-guide/
- **Files:** `gitlab--content-style-guide.html` and `gitlab--content-style-guide.txt`
- **Size:** 2,310,338 bytes (HTML) / 15,979 bytes (text). **SHA-256 (HTML):** `2c7eed64bd0236081115d2133635fabca14f38e83bf461ba242147554c285949`
- **Licence/terms seen:** the page's own footer states "© 2026 GitLab All Rights Reserved" (not an open licence, despite GitLab's general reputation for openness).
- **Why reputable:** GitLab publishes its actual internal working handbook publicly, by policy — this is the real document GitLab's own writers use, not a summary of it.
- **Confidence:** first-party seen.
- **What it hands off (its own structure, verbatim):** **Brand voice** — How our brand voice comes to life: Visionary, Empathetic, Intentional; **Style and formatting** — Style (Acronyms and initialisms, Contractions, Lists, Pronouns, Quotations, Spelling, Voice), Capitalization (Brand and publication names, GitLab feature names, GitLab functions/departments/teams, Job titles, Titles and headers), Dates and times (Date formatting, Time formatting), Punctuation and symbols (Ampersands, Colons, Commas, Dashes, Ellipses, Hyphens, Spacing), Numbers (Small numbers, Large numbers, Currencies, Percentages).
- **Already in the studio's plan / not planned:** naming its brand voice with three specific, load-bearing traits (Visionary, Empathetic, Intentional) — and stating explicitly how each "comes to life" in writing — is a sharper version of what the studio's plan currently leaves as free-text "tone words" in the brief (Step 0). A real brand voice is not just words; it is a short, named list of traits, each with its own explanation of how it shows up on the page.

### D18. GitLab — Brand Experience Handbook

- **Organisation:** GitLab Inc., same publisher as D17.
- **Title:** *GitLab Brand Experience Handbook*
- **Date/edition:** live handbook page; checked 2026-09-06.
- **What it is:** The parent handbook section D17 sits inside, describing the whole brand function and linking its component documents.
- **Language(s):** English.
- **URL:** https://handbook.gitlab.com/handbook/marketing/brand-and-product-marketing/brand/
- **Files:** `gitlab--brand-voice.html` and `gitlab--brand-voice.txt`
- **Size:** 2,286,235 bytes (HTML) / 2,240 bytes (text). **SHA-256 (HTML):** `aca858868e35c49e0908b3232b949b2ab51aa60578657925b9bd0fb61f66a859`
- **Licence/terms seen:** same "© 2026 GitLab All Rights Reserved" footer.
- **Why reputable:** same as D17.
- **Confidence:** first-party seen.
- **What it hands off (its own linked pages, verbatim):** Brand Strategy team page; Brand Creative team page — Brand Video team page, **Brand Guidelines**, Trademark guidelines, GitLab swag; and, cross-referenced from the same handbook, **The naming process at GitLab**.
- **Already in the studio's plan / not planned:** GitLab treats naming as its own standing PROCESS document, separate from the brand guidelines and the content style guide. The studio's plan has a naming gallery as an instrument (Part 5 Steps 1–2) but no equivalent to a written, reusable NAMING PROCESS document as something the studio hands off alongside the gallery itself.

### D19. Atlassian — Voice and tone

- **Organisation:** Atlassian.
- **Title:** *Voice and tone* (Atlassian Design System, Content section)
- **Date/edition:** live page; checked 2026-09-06.
- **What it is:** Atlassian's UI/product voice-and-tone guidance (the page states explicitly that broader marketing voice guidance is a separate, internal-only page).
- **Language(s):** English.
- **URL:** https://atlassian.design/foundations/content/voice-tone
- **Files:** `atlassian--voice-and-tone.html` and `atlassian--voice-and-tone.txt`
- **Size:** 274,255 bytes (HTML) / 9,889 bytes (text). **SHA-256 (HTML):** `19f3e9ef8d413512c5c9d36b9cd83631180912235275bb27978bf260809eebbd`
- **Licence/terms seen:** "© 2026 Atlassian", with a "License" link in the page footer I did not open (out of scope for this pass).
- **Why reputable:** Atlassian's own published design system.
- **Confidence:** first-party seen.
- **What it hands off:** three named voice traits — **Bold, Optimistic, Practical (with a wink)** — plus a stated rule that TONE (not voice) is what changes with the user's situation (an error versus a success), and a set of questions to calibrate a trait to a situation: what is the user's emotional state, what do they need right now.
- **Already in the studio's plan / not planned:** the explicit VOICE-STAYS-FIXED / TONE-SHIFTS-WITH-SITUATION distinction is sharper than anything in Part 5, which treats "tone words" as one flat list in the brief. A studio that wants to model tone properly would need a place for "what does this trait look like when the user just hit an error" — not currently planned.

### D20. Atlassian — Writing guidelines (Designing messages)

- **Organisation:** Atlassian, same publisher as D19.
- **Title:** *Designing messages* (the page D19's "writing guidelines" link now resolves to)
- **Date/edition:** live page; checked 2026-09-06.
- **What it is:** Atlassian's structural guidance for writing in-product messages (errors, confirmations, empty states and similar).
- **Language(s):** English.
- **URL:** https://atlassian.design/foundations/content/designing-messages
- **Files:** `atlassian--writing-guidelines.html` and `atlassian--writing-guidelines.txt`
- **Size:** 272,843 bytes (HTML) / 5,387 bytes (text). **SHA-256 (HTML):** `3724022de171fa0ea7806d7a5a0e86dfa6bf2411d01080d84ffa9fbeb1cbf41e`
- **Licence/terms seen:** same as D19.
- **Why reputable:** same as D19.
- **Confidence:** first-party seen.
- **What it hands off:** structural guidance for writing short in-product messages tied to a specific moment in a user's task (this is UX-writing territory, not marketing copy, but it is the same discipline the studio's strings grid, Part 5 Step 10, is meant to hold).
- **Already in the studio's plan / not planned:** matches the strings grid's state column (default, empty, error, loading) reasonably well; nothing new to flag beyond confirming the studio's shape is real.

### D21. Shopify — App Design Content Guidelines

- **Organisation:** Shopify.
- **Title:** *Content* (part of Shopify's App Design Guidelines for third-party app developers)
- **Date/edition:** live page; checked 2026-09-06. (Note: Shopify's older Polaris design-system URLs for "voice and tone" and "grammar and mechanics" now redirect to a generic API reference page — Shopify appears to have retired or restructured that content since it was last indexed; this current page is what replaced it.)
- **What it is:** Shopify's content rules for any third-party developer building an app that appears inside Shopify's own admin interface — voice and tone, plus content-specific writing principles.
- **Language(s):** English.
- **URL:** https://shopify.dev/docs/apps/design/content
- **Files:** `shopify--app-design-content-guidelines.html` and `...txt`
- **Size:** 320,613 bytes (HTML) / 4,372 bytes (text). **SHA-256 (HTML):** `8f56af12cfac23f136977a9957d5cf70ccbd6d9c5668a8d41c256a38141684b6`
- **Licence/terms seen:** none stated on the page itself.
- **Why reputable:** Shopify's own developer documentation site.
- **Confidence:** first-party seen.
- **What it hands off:** "Match the voice of the Shopify admin so your app feels like part of a merchant's workflow... adjust your TONE to the merchant's situation: an error message calls for a more direct tone than an onboarding tip" (the same voice/tone split as D19, independently confirmed by a second named company); a "use plain language" principle stated with the reason "Shopify merchants are located all over the world" — plain language as an INTERNATIONALISATION requirement, not just a clarity one.
- **Already in the studio's plan / not planned:** framing plain language as required BECAUSE the audience is global and multilingual (not simply "because it's clearer") is a sharper justification than anything in the studio's plan, which treats plain-language and Arabic/English bilingual support as two separate concerns rather than one same reason.

### D22. Google — Developer Documentation Style Guide: Highlights

- **Organisation:** Google.
- **Title:** *Highlights* (the summary page of the Google Developer Documentation Style Guide)
- **Date/edition:** page states "Last updated 2025-04-02."
- **What it is:** The condensed, one-page version of Google's full documentation style guide.
- **Language(s):** English.
- **URL:** https://developers.google.com/style/highlights
- **Files:** `google--developer-doc-style-highlights.html` and `...txt`
- **Size:** 77,908 bytes (HTML) / 2,201 bytes (text). **SHA-256 (HTML):** `f32635c7d164c8deda5acfa37832a758a2953c490a736833c805221e8fa3443d`
- **Licence/terms seen:** "the content of this page is licensed under the Creative Commons Attribution 4.0 License, and code samples are licensed under the Apache 2.0 License" — stated explicitly on the page.
- **Why reputable:** Google's own developer documentation site.
- **Confidence:** first-party seen.
- **What it hands off (verbatim groupings):** **Tone and content** (be conversational and friendly without being frivolous; don't pre-announce anything; use descriptive link text; write accessibly; write for a global audience); **Language and grammar** (use "you" not "we"; use active voice; standard American spelling; conditions before instructions); **Formatting, punctuation, and organization** (sentence case for titles/headings; numbered vs bulleted lists; description lists for paired data; serial commas; code font for code; bold for UI elements; unambiguous dates); **Images** (alt text; high-resolution or vector where practical).
- **Already in the studio's plan / not planned:** "put conditions before instructions, not after" is a specific, checkable rule (e.g. "If X, do Y" rather than "Do Y if X") with no equivalent anywhere in the studio's findings family — a real, named convention the studio's UI-text checks do not currently carry.

### D23. Microsoft — Writing Style Guide (Welcome)

- **Organisation:** Microsoft.
- **Title:** *Welcome to the Microsoft Writing Style Guide*
- **Date/edition:** page states "Last updated on 2025-01-08"; footer states "© 2026 Microsoft."
- **What it is:** The landing/overview page of Microsoft's full public writing style guide (the guide itself runs to many linked sub-pages; this pass captured the overview and top-level index of its three named sections, not every sub-page).
- **Language(s):** English.
- **URL:** https://learn.microsoft.com/en-us/style-guide/welcome/
- **Files:** `microsoft--writing-style-guide-welcome.html` and `...txt`
- **Size:** 47,078 bytes (HTML) / 1,603 bytes (text). **SHA-256 (HTML):** `62f95074ab237cf0ffe42807de3f5b1d9cf230cafc83f8ae466d8351860f366f`
- **Licence/terms seen:** "© 2026 Microsoft. All rights reserved."
- **Why reputable:** Microsoft's own official documentation site (learn.microsoft.com).
- **Confidence:** first-party seen (overview page only; the guide's sub-pages were not individually downloaded — see Honest gaps).
- **What it hands off (its own top-level contents):** Top 10 tips for mastering Microsoft style and voice; Bias-free communication; Global communications. Voice is described as "warm and relaxed, crisp and clear, and ready to lend a hand."
- **Already in the studio's plan / not planned:** "Bias-free communication" and "Global communications" as their own STANDING, top-level sections (not sub-points under general style) match Mailchimp's separate "Writing About People" chapter (D16) — a second, independent confirmation that real style guides give this its own named place, which the studio's plan currently does not.

## Part C. The fields, side by side

### Brief fields (Part A documents)

| Field / element | D1 IPA-BetterBriefs | D2 UAE TDRA Topic Brief | D3/D4 MENA Effie | D5 UK Univ. Liverpool tender |
|---|---|---|---|---|
| Objective(s), named and typed | Yes — split into Commercial / Behavioural / Attitudinal | Yes — "Details and Goals of the Campaign", "Expected Outcomes" | Yes — Section 1: Challenge, Context & Objectives | Implied in "Description" only, not a separate field |
| Target audience | Yes — "Target the right people" | "Targeted Sector" | Implied inside Insights & Strategic Idea | Not stated as its own field |
| Budget | Yes — part of "the backbone" | Not a field | Not applicable (post-hoc case) | Yes — Total value (estimated) |
| Timeline / dates | Not a named field | Starting Date, Finish Date | Eligibility period (external rule, not a field) | Contract dates (estimated) |
| Single message / big idea | Yes — "one single-minded message" | Not a field | Section 2: the strategic idea | Not a field |
| Insight | Named as a craft aim ("insightful > insight"), not a field | Not a field | Yes — Section 2: Insights & Strategic Idea | Not a field |
| Evaluation / success criteria | Yes — "align on evaluation" | "Expected Outcomes" | Section 4: Results, tied back to Section 1 | Not stated (implied in the wider RFQ) |
| Owner / accountable person | Not a field | Yes — "Owner" | Not applicable | Not a field (implied: the university) |
| Campaign "type" as a category | Not a field | Yes — "Campaign Type" | Yes — the entry category itself | CPV classification (procurement category, not creative type) |
| A stated "why now" / rationale | Yes — "note: clearly articulate why this brief is necessary" | Rationale required only if the campaign is NOT in the annual plan | Implied in Challenge & Context | Implied in Description |

### Hand-off sections (Part B documents)

| Section family | Present in |
|---|---|
| Voice / tone, named with specific traits | D6 (Aramco's "our style"), D10 (UNICEF), D16 (Mailchimp, "Voice and Tone"), D17 (GitLab: Visionary/Empathetic/Intentional), D19 (Atlassian: Bold/Optimistic/Practical), D21 (Shopify) |
| Word-level style rulings (an A–Z or glossary of specific words) | D6 (Aramco's error-pair glossary), D13 (GOV.UK A-Z), D16 (Mailchimp Word List) |
| Grammar and mechanics (punctuation, numbers, dates, capitalisation) | D6, D9, D13, D16, D17, D22 |
| Named press/editorial formats (press release, report, interview, talking points) | D6 (news item, report, feature, interview, press kit), D7 (press statement, urgent statement, talking points) |
| Writing for a specific channel (email, social) | D16 (Writing Email Newsletters, Writing for Social Media) |
| Writing for translation / a second language | D16 (Writing for Translation) |
| Writing about people (bias-free, inclusive language) as its OWN section | D9 (Conscious style, 18F — related), D16 (Writing About People), D23 (Bias-free communication) |
| Accessibility as its own section | D15 (implicit across pages), D16 (Writing for Accessibility) |
| Legal/trademark content rules | D16 (Writing Legal Content, Copyright and Trademarks), D18 (Trademark guidelines) |
| Visual identity system (logo, colour, type) beyond text | D8, D10, D11, D12 |
| A named naming PROCESS document (not just a naming gallery) | D18 |
| Third-party usage rules (what a NON-owner may say/show) | D11, D12 |
| A required post-campaign report structure | D2 |

## Part D. What the documents show that the plan does not hold

Pulling together the "not already planned" notes above, the same handful of gaps kept recurring across documents that never referenced each other:

1. **Objectives split into three linked, named types (commercial / behavioural / attitudinal)** — D1, confirmed independently by D2's "Details and Goals" plus "Expected Outcomes" split. The studio's brief step has one generic objective field.
2. **A voice named as a short list of specific traits, each explained in terms of how it shows up on the page** — D17 (Visionary/Empathetic/Intentional) and D19 (Bold/Optimistic/Practical) both do this independently. The studio's brief carries free-text "tone words," not named, explained traits.
3. **Voice stays fixed; tone shifts with the user's situation** — stated explicitly and identically by two unrelated companies (D19 Atlassian, D21 Shopify). Not a distinction the studio's plan currently draws.
4. **"Writing about people" / bias-free language as its own standing section**, separate from general voice and tone — D16 (Mailchimp) and D23 (Microsoft) both give it a first-class place. The studio folds this into general craft.
5. **A third kind of constraint, beyond must-say/must-not-say: "may reference, but only this specific way"** — D12's "how to celebrate without creating an unauthorised association." Not modelled in the mandatories strip.
6. **Named press/editorial FORMATS as their own family** (press statement, urgent clarification, talking points, spokesperson conduct) — D6 and D7, two unrelated organisations, both give this real structure. The studio's plan does not have a "press form" asset family at all.
7. **A required post-campaign report, closing the loop from objectives to outcome** — D2. The studio's proof ledger and coverage bar work DURING a job; nothing in the plan closes a job with a stated report back against its own original objectives.
8. **A stated commercial envelope (budget, contract dates) inside the brief itself, separate from the creative deadline** — D5. Real client briefs carry money and procurement timing as fields, not just creative ones.
9. **A brief's own evaluation criteria, decided up front and attached to the brief** — D1's "align on evaluation." The studio's Hand off step checks against the brief's stated intent but does not model an explicit, separate evaluation-criteria field agreed before work starts.
10. **A named, separate naming PROCESS document, alongside the naming gallery** — D18. The gallery holds candidates; nothing hands off the METHOD for how a name gets chosen.

## Found along the way

- **Effie's Cannes Lions Young Lions "brief" trail was a dead end worth recording:** a specific 2024 Cannes Young Lions creative brief PDF (cannesyounglions.ncm.com/files/PDF/2024-lions-brief.pdf) turned out to be a broken link on a since-rebuilt Wix site; the file I fetched from it was the site's front page, not a brief, so I discarded it rather than keep a mislabeled document. D&AD's New Blood Awards briefs — real, named briefs from real brands (HSBC, Duolingo, L'Oréal and more, for the 2026 edition) — exist but require a free account login to download, which this pass's rules do not allow; the 2026 list of 22 brand/brief names itself (no login needed) is recorded under D-none/Honest gaps below since I could not verify the brief documents themselves.
- **UNICEF's own website actively blocks automated fetching** (HTTP 403 to both curl and Anthropic's WebFetch) even for files meant to be public — worth knowing for any future pass that wants more UNICEF material; the Wayback Machine is the workaround, when a snapshot happens to exist.
- **Saudi Arabia's Digital Government Authority (dga.gov.sa)** sits behind a Cloudflare bot challenge that returns an HTML "Attention Required!" page instead of the PDF, even though the guideline ("The Guideline of Digital Content of Government Websites") is meant to be a public download; I could not find a Wayback Machine snapshot either.
- **Careem's own brand guidelines site (brand.careem.com)** genuinely does hold a dedicated "Tone of voice" page — visible in its menu structure — but the whole site is a client-rendered Angular/WordPress hybrid with no server-side text; its WordPress REST API confirms the page exists (id 111, last modified 2023-11-14) but returns empty content fields, meaning the actual words are injected by JavaScript this pass could not run. This is a genuine, named MENA agency-quality brand voice document that exists but could not be captured as text.
- **Google's Material Design 3 site (m3.material.io)** is the same story: an Angular single-page app with no server-rendered content at all (the raw HTML is a bare `<mio-root>` tag).
- **The MENA Effie entry kit's judging comments are themselves a small corpus of real, attributed craft advice** worth another pass's attention — quoted anonymous-judge lines like "Craft a real insight. One that is true to the audience and brand — not just an observation, data point or an expected statement" read as genuine practitioner voice, not marketing copy.

## Honest gaps (what could not be reached, what was paywalled, what was refused)

- **D&AD New Blood Awards 2026 briefs** — 22 real briefs from real brands, confirmed to exist, but gated behind a free account signup; not downloaded, per the rule against logins.
- **UNICEF Tajikistan — a genuine, named creative brief** (`Creative_brief_eng_EU_UNICEF.pdf`, for an EU-UNICEF child migration project) was found by search but unicef.org refused the fetch (HTTP 403) and no Wayback Machine snapshot exists for that specific file; this would have been one of the strongest Part A documents in this catalogue had it been reachable.
- **UNICEF Style Book, July 2024** — found only reproduced on a third-party cluster site (washcluster.net), not on unicef.org directly, so not downloaded (the rule was to prefer the organisation's own hosting; a September 2018 edition WAS reachable but also returned HTTP 403 from unicef.org directly).
- **Saudi Digital Government Authority's "Guideline of Digital Content of Government Websites"** — blocked by Cloudflare's bot check; no archived copy found.
- **UK Government Communication Service's OASIS campaign-planning guide** — the guide is real and named (Objectives, Audience insight, Strategy/idea, Implementation, Scoring/evaluation) but every URL I found for its PDF (across three different domain migrations: communications.gov.uk, gcs.civilservice.gov.uk, wpclient.connect.gcs.civilservice.gov.uk) returned a 404; the department appears to be mid-migration of its guidance site and I could not find a live copy in the time this pass allowed.
- **Careem's tone-of-voice page and Google's Material Design 3 content-design pages** — both real, both confirmed to exist, neither reachable as text without a JavaScript-executing browser (see Found along the way).
- **Cannes Young Lions 2024 brief** — the URL found by search is dead; not pursued further given the time budget.
- **stc, Ooredoo and Zain (major MENA telecom) brand guidelines** — real documents clearly exist (referenced in trade coverage and partner portals) but every copy I could find was hosted on Scribd, a third-party document-sharing site, not the companies' own domains, so authorship could not be independently confirmed; not downloaded.
- **The "Ogilvy DO Brief" template**, widely circulated online and commonly attributed to Ogilvy, could not be traced to any page Ogilvy itself publishes; every copy I found was on Scribd, Pinterest, or a legal-forms site. I judged this NOT reputable enough to include (see Left out and why).
- **Bahrain's iGA and Kuwait's CAIT** — no digital content or editorial style guide from either could be found published at all, by either organisation; this may be a genuine negative finding (these two governments may simply not publish one) rather than a search failure, but I could not confirm which.
- **Qatar's Government Communications Office (GCO)** — has an official website but no downloadable media or style guideline document could be found on it.

## Left out and why

- **The "Ogilvy DO Brief" template** — excluded. Every copy traced back to Scribd, Pinterest, or a legal-document-signing site, never to Ogilvy's own domain or an Ogilvy-authored publication. This is exactly the "reads real but I cannot say who made it and when" case the brief warned against, however famous the name attached to it is.
- **HubSpot, Copyhackers, and similar marketing-tool "free brief template" pages** — excluded on purpose. These are real companies, but the documents in question are generic lead-magnet templates written by a marketing-tools vendor for anyone to download, not a brief a named agency or brand actually used on a real job — the exact "anonymous template" pattern the brief ruled out, even though the publisher's name is known.
- **Any brand-guideline PDF I could only find on Scribd or SlideShare** (stc, Ooredoo, Zain telecom guidelines; an earlier Saudi Ministry of Culture guideline) — excluded, because a document reproduced on a third-party sharing site, with no way to check it against the organisation's own copy, does not meet "attributable to that organisation" cleanly enough. This is a size-of-catalogue trade rather than a quality one: these are very likely genuine, but I could not verify it myself within this pass.
- **Cannes Lions / Young Lions and D&AD New Blood as A LIVE CATEGORY** — I did not spend further time chasing other years or regional mirrors of these competitions once the specific files I found were either dead links or login-gated; a future pass with permission to create a free account could likely recover several of D&AD's 22 real 2026 briefs directly.
- **UAE, Saudi and Qatari TELECOM and AIRLINE brand books** (Emirates, Etihad, Qatar Airways) — not searched at all in this pass; these are exactly the kind of large, reputable, MENA-headquartered organisation this brief wants, and are a clear next place to look.
- **Any document behind WARC** — WARC hosts the IPA's own Effectiveness Databank case studies (which would likely contain real, reproduced briefs with agency attribution) but access is subscription-only; not pursued.

## Index line to add

- [Real briefs and hand-off documents from named agencies and marketing teams](real-briefs-and-hand-offs.md) — 23 downloaded, attributable documents (5 real briefs, 18 hand-off guides/decks/manuals) from named agencies, governments and brands, MENA and global, with the files themselves kept in `real-briefs-and-hand-offs/`; Part C compares their fields side by side and Part D lists ten things they hold that the copywriter-studio plan (Part 5) does not yet
