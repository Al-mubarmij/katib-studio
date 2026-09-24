# Family C — creator, publishing and localization platforms: what they have that the studio lacks

**Provenance:** Sonnet 5 (claude-sonnet-5) · subagent, read-only researcher · 2026-09-25.

**Read first, per the brief:** CHARTER.md; NOW.md §1–§2; FEATURE-REGISTER.md and roadmap.md; research/INDEX.md (all 2026-09-25); the first pass's findings, `research-features.md` (Opus 5.5, 2026-09-24 to 25) — its 21-item ranked table already covers Substack, beehiiv, Kit, Ghost, Typefully, Buffer, Publer, and YouTube Studio's translated-packaging surface. Nothing below repeats an item that table already ranks; where this pass's own search reached the same platform, it is noted as corroboration, not re-ranked. Code read to ground "in the record": `packages/core/src/packaging.ts`, `translations.ts`, `translatorNotes.ts`, `lexicon.ts`; `packages/packs/src/formats.ts`, `packagingProfiles.ts`; `docs/studio/research/episode-teaser-and-announcement-assets.md` (the Community-post/Premiere-page split, already shipped as ADR 0144 — not re-proposed).

## The ranked table

| # | Feature | Kind | Platforms | Who it helps, and how much | Fit | Size |
|---|---|---|---|---|---|---|
| 1 | A termbase: a project's own word carries its approved translation per language, and a check flags a translated passage that doesn't use it | a | Crowdin, Lokalise, Smartcat, Trados/MultiTerm, memoQ | Every bilingual writer and copywriter, Arabic most. High: the studio has no way to say "call this person X in Arabic, always" and be told when a translation drifts | Fits (ADR 0176/0177's findings-offer-their-fix pattern; ADR 0004, a fact not a score) | Medium |
| 2 | A Cards-and-End-Screen plan, filled in beside Packaging, ahead of upload | b | YouTube Studio | Every long-video creator. High: these fields are typed into YouTube Studio at upload today with no draft anywhere, the same gap Packaging itself closed for title/description/tags | Fits (a data record beside `Packaging`, ADR 0024's own shape) | Medium |
| 3 | Hashtags/tags as their own field, kept out of the caption and its count | b | Later ("keep captions clean"), Buffer, Instagram's own first-comment convention | Thread and social writers, and video creators writing a description. Medium-high: three of the studio's written Formats have "no tag field... to write" today | Fits (the pattern `Packaging.tags` already uses for the video Format, extended to the others) | Small |
| 4 | A prior translation of the same English sentence, offered as a one-click fill when it recurs | b | Crowdin, Lokalise, Smartcat, Trados, memoQ (translation-memory exact/leverage match) | Writers translating a piece with a repeated line (a sign-off, a CTA, a disclaimer) into Arabic or another language. Medium | Fits (pull-only, literal match, no fuzzy score — the same posture `translationStaleness`'s gettext-fuzzy model already takes) | Small–medium |
| 5 | Podcast show notes with clickable chapter timestamps, in the host's own written format | b | Spotify for Creators, Transistor | Podcast writers — but the studio has no podcast project type yet. Low today, high once L8 lands | Needs L8 first (roadmap, "the podcast run-of-show," planned/unsequenced); the derivation itself already exists for video chapters | Large (blocked on a new project type) |

## 1. What this pass checked in the code (2026-09-25), so "in the record" below is accurate

- **Translations and terms.** `Translation` (`translations.ts`) aligns by section, carries a per-language register/numerals and a per-section transcreation note; `translatorNotes.ts` is a source-side note per section, read by every language. `lexicon.ts` is a **project's own words** list — explicitly "NO LANGUAGE FIELD ON PURPOSE," one spelling, one note, never a per-language translation. Nothing anywhere checks a translated section against an approved target-language term.
- **Packaging.** `packaging.ts` holds titles, thumbnail text, description, tags, pinned comment, derived chapters (with the exact YouTube rule already cited in `packagingProfiles.ts:241` — first timestamp 00:00, at least three, each ≥10 seconds, verified first-hand against `support.google.com/youtube/answer/9884579`, read 2026-09-25), sponsor fields and a premiere moment. **No Cards, no End Screen.**
- **Formats.** `formats.ts:442` states plainly that the Newsletter/Thread/Article formats carry "no tag field and no pinned comment to write" — only the video Format's `Packaging.tags` exists.
- **The Community post and Premiere page** (YouTube's own "teaser" mechanisms) are already researched in depth and already shipped as `deliverable.teaser` (ADR 0144); that entry even catches a real aspect-ratio defect (16:9 drawn for a 1:1 mechanism) — not re-raised here since it is a known, logged gap, not a new finding.

## 2. The items, in rank order

### 1. A termbase with an approved translation per language (kind a)

**What it is.** Beside each of a project's own words (person, place, coined term — the existing `LexiconEntry`), an approved rendering in each language the project has added, and a check that reads every translated section for that word's source-language spelling and flags it when the target-language text doesn't carry the approved rendering (or carries a different one). A term can also be marked "do not translate" — the studio already has this mark for a document (`translatorNotes.ts`'s sibling, ADR 0100 per `writers-own-words-dictionaries-and-glossaries.md`), but not tied to the project-wide word list, so it is typed once per place it appears rather than once per word.

**Who has it.**
- Crowdin's glossary "term marked **not recommended** or **obsolete**" is caught by its own **"Consistent terminology"** QA check: "The translation doesn't use the glossary term for a source word, or uses a term marked not recommended or obsolete in the glossary," https://support.crowdin.com/project-settings/qa-checks/ (read 2026-09-25). The check list also names Tags mismatch, Variables mismatch and Punctuation mismatch, the placeholder-consistency family.
- Lokalise's glossary: a term, a general description, and — "Here, you can translate your term into the project languages and optionally provide translated descriptions" — plus a **Forbidden** flag ("Enable this option if the term must not be used in translations"), mutually exclusive with non-translatable, https://docs.lokalise.com/en/articles/1400629-glossary (read 2026-09-25).
- Smartcat: "approved terms are highlighted in the source as you go, and a QA rule flags any segment where the approved translation was not used," and its terminology QA "takes morphology into account, meaning that terms translated correctly but using a word form other than in the glossary will not be regarded as errors," https://help.smartcat.com/glossary-management-create-import-export/ and https://help.smartcat.com/1539789-quality-assurance/ (read 2026-09-25).
- Trados/MultiTerm: "Checking that there are no forbidden terms if any have been marked as such in the termbase," https://www.web-translations.com/blog/quality-control-features-in-trados/ (read 2026-09-25).
- memoQ: "memoQ checks each word and phrase in the source cell, and offers a suggestion for each that is found in the project's term bases," https://docs.memoq.com/helpcenter/memoQ-desktop-app/Getting-Started/Dont-Type-Use-TM.htm (read 2026-09-25).

**Who it helps, how much.** Every writer with a project in more than one language, and Arabic writers especially — a name with a settled Arabic spelling (hamza form, definite article) drifting between sections is exactly the class of thing FR-U184/185 already ships the SOURCE half of (a canonical spelling, one project). This closes the other half: what that word becomes in each ADDED language.

**Charter fit.** A fact, never a verdict (ADR 0004): the check states "this section's Arabic doesn't carry the approved rendering of Ahmad," never a quality score. It joins the same offer-a-fix, stay-judged pattern the other findings already use (ADR 0176, ADR 0177).

**How it would sit.** `lexicon.ts`'s `LexiconEntry` gains an optional per-language map (the same "keyed by BCP 47 code, absent means not yet given one" shape `Translation.code` already uses); the check lives beside `checks.ts`'s other per-format findings, reading `translations.ts`'s `sections` against the lexicon the same way the Arabic spelling check already reads it (FR-U192, FR-U184's "respected by the Arabic spelling check").

**In the record.** No row. FR-U192 ("Dialect lexicon and spelling-consistency ledger," candidate) is adjacent but scoped to one language's own spelling variants, not a cross-language approved rendering; its own text says "the list carries no language field," which is the exact thing this item adds.

### 2. A Cards-and-End-Screen plan (kind b)

**What it is.** Beside Packaging's title, description and chapters: a small ordered list of up to five Card entries (type — Video, Playlist, Channel or Link; an optional message; a rough "around here" timing tied to a section) and an End Screen plan (up to four elements in the last 5–20 seconds — feature a video, a playlist, a subscribe prompt, a link — each with the same rough timing). The writer fills these in while the script is still fresh; the person uploading reads them off instead of inventing them at the last minute, exactly the job Packaging already does for the title and description.

**Who has it.**
- Cards: "You can use info cards to make your videos more interactive. Info cards can feature a video, playlist, channel, or link." Up to five per video; "Message and teaser text are required for channel cards"; creators set a start time; "Cards are shown below the video description." https://support.google.com/youtube/answer/6140493 (read 2026-09-25).
- End screens: "End screens can be added to the last 5–20 seconds of a video... You can add up to four elements to your end screen for videos with standard 16:9 aspect ratio." https://support.google.com/youtube/answer/6388789 (read 2026-09-25).

**Who it helps, how much.** Every long-video creator publishing to YouTube — high, because unlike the title and description (which Packaging already drafts), these fields are typed straight into YouTube Studio today with no earlier draft anywhere in the studio, and a creator picking "which of my own videos to feature" is exactly the kind of decision that benefits from being made once, ahead of time, next to the rest of the packaging.

**Charter fit.** The same posture Packaging already takes: the studio never uploads or schedules anything (out per the roadmap's "How this stays honest" list), it only holds the words and choices the writer has already made, ready to be read off at upload. No new mechanism — a sibling record to `chapterLabels` and `sponsor` on the same `Packaging` type.

**In the record.** No row names it; nearest neighbour is Packaging itself (shipped) and the teaser/Premiere work (ADR 0144, shipped).

### 3. Hashtags/tags as their own field (kind b)

**What it is.** A tags/hashtags field on the Newsletter, Article, Thread and video-description surfaces, kept out of the caption's own text and its character count — the same shape `Packaging.tags` already gives the video Format, extended to the Formats that presently have none.

**Who has it.**
- Later: "Keep captions clean, add 3-5 hashtags, and schedule" a first comment separately, https://later.com/blog/instagram-first-comment/ (read 2026-09-25) — the load-bearing convention is that the caption and the hashtag block are two different pieces of text a creator writes, not one blob.
- Instagram's own count: "Instagram allows up to 30 hashtags on a post... Hashtags placed in comments also count toward the 30-hashtag post limit" (search-aggregated across several sources including Sendible and TypeCount, 2026-09-25 — Instagram's own help center page for this was not reached directly this pass, so this is **not found first-hand**, marked as a hint only, per ADR 0208's cited-cap rule).
- TikTok and Instagram's own caption CHARACTER caps (2,200, sometimes reported as 4,000 for TikTok's in-app composer) could not be confirmed against either platform's own help center this pass (`help.tiktok.com` and Instagram's help center were both unreachable directly) — **not found first-hand**, same honest gap the first pass logged for Threads and LinkedIn.

**Who it helps, how much.** Medium-high: every Thread/social writer, and any video creator's description, which routinely carries hashtags today typed straight into the one description field.

**Charter fit.** Fits the existing `Packaging.tags` precedent exactly; a cap is cited only where a platform's own page states one (ADR 0208) — today that is none of TikTok, Instagram, Threads or LinkedIn, so the field would ship with no cap, a plain text list.

**In the record.** Sits beside road-3 (the Thread project type, planned) and the first pass's item 6 (the Thread's own package) — a small addition to that item's scope, not a duplicate of it.

### 4. A prior translation offered on repeat (kind b)

**What it is.** When the writer opens a section to translate and its English body (or a sentence inside it) exactly matches text already translated elsewhere in the same project, the matching translation is offered as a one-click fill — never applied silently, always inspectable and editable after.

**Who has it.** Every CAT tool's translation memory is this mechanism at the sentence/segment grain: "Translation memories are databases where the source text and its translation are stored, and whenever a phrase already stored... is to be translated, it will be readily made available," https://help.smartcat.com/1539789-quality-assurance/ (search summary, 2026-09-25); Lokalise's is described as "fuzzy matching and concordance search," https://lokalise.com/product/translation-quality-assurance/ (search summary, 2026-09-25). This pass deliberately reports only the EXACT-match case, since a fuzzy-match PERCENTAGE is a similarity score ADR 0004 already refuses — the same line the studio's own `translationStaleness` already drew when it built a plain boolean flag instead of gettext's percentage.

**Who it helps, how much.** Medium: writers translating a piece with a recurring line — a channel sign-off, a CTA, a disclosure sentence, the kind of text the reusable-blocks item in the first pass (#12) already identifies as common across a creator's work.

**Charter fit.** Pull-only, literal match, no score; the writer sees it offered and chooses.

**In the record.** No row. Nearest neighbour is the first pass's item 12 (reusable blocks across projects) — this is the same instinct applied within `translations.ts` specifically, at the section grain the file already keys everything to.

### 5. Podcast show notes with clickable chapters (kind b, blocked)

**What it is.** A podcast episode's show notes, with chapter timestamps in the exact written format podcast hosts expect ("(00:00) Intro"), derived from the script's own sections and pace — the identical derivation `derivedChapters()` already performs for YouTube, pointed at a different destination's format.

**Who has it.** Spotify: "Write chapter timestamps and titles in your episode description... timestamp title, e.g. (00:00) Intro"; "You need at least 3 chapters per episode" and "at least 30 seconds between each chapter's start time," https://support.spotify.com/us/creators/article/episode-chapters/ (read 2026-09-25). Transistor pre-fills notes from placeholder tags — `{{chapters}}`, `{{transcript}}`, `{{people}}` — "we'll automatically convert the chapters in your MP3 to bulleted show notes (with timestamps)," https://support.transistor.fm/en/article/what-are-dynamic-show-notes-agusa9/ (read 2026-09-25).

**Who it helps, how much.** Podcast writers — but the studio has no podcast project type today; NOW §2's table names only the Charter's five formats plus Campaign, and the roadmap's L8 ("Other project types past the five the Charter names, the podcast run-of-show") is planned but unsequenced.

**Charter fit.** Not a build item on its own — it needs L8 first, an owner call, not a proposal this pass makes. Reported because the mechanism (derive chapters from sections and pace, in the destination's own written shape) is proven twice over now (video chapters, shipped; two podcast hosts' own conventions, first-party read) and is worth having on file when L8 is picked up.

**In the record.** L8, planned/unsequenced.

## 3. Corroboration, not new findings

- **Links, lists and block quotes** (first pass item 1): LinkedIn's own newsletter article editor confirms the same gap from a fourth angle — "bold, italicize any text, add ordered or unordered lists, add blockquotes, or add a divider," https://www.linkedin.com/help/linkedin/answer/a517940 (read 2026-09-25). Not re-ranked; the first pass already ranks this #1.
- **The Community post / Premiere page** (YouTube's teaser mechanisms): already fully researched (`research/episode-teaser-and-announcement-assets.md`) and already shipped (ADR 0144). Not re-proposed.
- **Medium's footnotes**: checked and found NOT to be a real, first-class feature — "footnotes are not supported in Medium," writers fake them with superscript and a manually-added section (search-aggregated, 2026-09-25) — so Medium is not added as a citation for the first pass's own footnotes-adjacent findings.

## 4. Features that would break a Charter principle (kind c; not proposed)

| Feature | Where seen | Principle it breaks |
|---|---|---|
| AI voice translation and lip-sync dubbing for Reels | Meta: "Creators can use Meta AI to transform their reels so they sound and look fluent" in other languages, with lip-syncing, https://about.fb.com/news/2025/11/instagram-empowers-creators-to-go-global-with-local-voice-translations-and-fonts/ (read 2026-09-25) | Principle 6 and the near-term "no AI generation" rule; also "nothing is invented" — it invents speech |
| Instagram's AI-generated bilingual caption track | Same source, "Bilingual Captions" | The same |
| TikTok's auto-generated on-screen captions from speech-to-text | TikTok's built-in auto-caption feature (search-aggregated, 2026-09-25) | The same — it is machine transcription, not the writer's own translated text |
| Scheduling and auto-publishing a first comment or a post | Later's "Schedule an Instagram first comment to publish with your post," https://later.com/blog/instagram-first-comment/ (read 2026-09-25); Buffer, Publer the same | The roadmap's out list: sending, scheduling |
| Hashtag suggestions tailored to an audience | Later: "unique Hashtag Suggestions tailored to your audience," https://blog.later.com/blog/instagram-first-comment/ (read 2026-09-25) | Needs a model or live platform data; also close to trend-scraping, which the roadmap already rules out |
| Per-tier paywalled audience targeting on a post | Patreon: publish "exclusively for paid members (all or specific tiers)," https://support.patreon.com/hc/en-us/articles/115004048046-Posting-to-your-Patreon (read 2026-09-25) | Not a writing capability — a monetization/access-control feature the studio has no server-side audience model for; the closest the studio comes (where a free preview ends) is already in the first pass's item 8 |
| A "Consistent terminology" percentage or LQA score across a glossary | Smartcat's "AI LQA scores," https://help.smartcat.com/ai-translation-overview/ (read 2026-09-25) | Principle 5 — a score, not a fact; this pass's own termbase item (§2.1) proposes only the plain flag half, explicitly not the score |
| Pseudo-localization preview | Lokalise: "pseudolocalization is available as a tool" for UI testing, https://lokalise.com/product/translation-quality-assurance/ (search summary, 2026-09-25) | Not a Charter break so much as a mismatch: it exists to test fixed-width UI strings for overflow, which has no analogue in a continuous prose page — noted as checked and not fitting, not proposed |

## 5. Limits of this pass

- TikTok's and Instagram's own help centers (`help.tiktok.com`, Instagram's help center) could not be reached directly this pass; every TikTok/Instagram character-limit claim above is marked "not found first-hand" or "search-aggregated," never stated as a cited cap.
- Crowdin's, Lokalise's, Smartcat's, Trados' and memoQ's own docs were reached directly for the specific quotes in §2.1; their general feature overviews earlier in this pass's search came back as search summaries first and were then verified by a direct fetch for the load-bearing claims only.
- Patreon, Medium and LinkedIn's own help centers were read directly where cited; nothing from them beyond §2.1–§3 and the kind-c table was found to fit the studio (Medium's curation/publications model and Patreon's collections both read as organizational features closer to the roadmap's own L2, "series and episode management across projects," than to a new item, so neither is proposed separately).
- YouTube's own help pages for Cards, End Screens and Chapters were each read directly (2026-09-25); the Community-post and Premiere-page pages were not re-fetched, since the existing corpus entry already reads them first-hand.
- This pass did not attempt TikTok Creative Center, Instagram's Meta Business Suite scheduling tools, or podcast hosts beyond Spotify and Transistor (Buzzsprout, Podbean) in any depth — flagged as unexplored rather than checked-and-empty.
