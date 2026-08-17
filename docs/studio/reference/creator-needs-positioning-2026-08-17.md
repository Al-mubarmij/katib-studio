# Creator needs and product positioning — research, 2026-08-17

**Status: evidence, not authority.** This is outside research for a positioning discussion. It does not change `product/CHARTER.md`, `roadmap.md`, `NOW.md`, or `FEATURE-REGISTER.md`, and nothing named here is authorized to build. Any item the owner wants pursued needs its own decision and, where it touches a recovered capability, its own Feature Register update — the normal process this repo already uses.

Sources are web research (WebSearch), current as of 2026-08-17. Every claim below is footnoted with the page it came from.

---

## Q1 — Should we compete with screenwriting software?

**Verdict up front: the owner's belief holds up under evidence.** Film/TV screenwriting is a mature, format-locked market not worth entering; YouTube/online-video scripting is a real gap that general-purpose docs and AI generators currently split between them, with nothing occupying the middle.

### The screenwriting side is mature and format-locked

Roundups from 2025–2026 treat the category as settled: Final Draft is called "the industry standard for decades," Fade In is positioned as a cheaper Final-Draft-compatible rival, Highland 2 and Fade In lead on "own your software, keep it simple," Celtx bundles pre-production, and Arc Studio targets beginners with a free tier — six-plus mature, well-differentiated products already carving up the same buyer.①②

The format lock-in is real and specific, not just habit: Fountain is an open plain-text markup (INT./EXT., all-caps character cues) that any Fountain-aware app can render into standard format③④; `.fdx` (Final Draft's XML) is "the de facto Hollywood delivery standard" — "if a studio or showrunner asks for a file, they will very likely mean `.fdx`."③ The WGA's own registry accepts ASCII, XML, PDF, Word, Final Draft, and Movie Magic Screenwriter, and will also take Fountain from Highland, Slugline, Scrivener, or Fade In⑤ — meaning the whole ecosystem (six-plus tools) has already converged on interoperating with two formats. A new entrant would need to support both just to be usable by a working screenwriter, for zero differentiation.

### The YouTube/online-video side is a real gap, and the shape of the gap is specific

Search after search for "YouTube script writing tool" turns up two things, not a mature middle tier:

1. **Plain advice to use Google Docs or Word.** A 2026 StudioBinder roundup, aimed at people looking for the "best" YouTube scripting tool, still says: "Traditional Tools — For those preferring conventional approaches, Google Docs or Microsoft Word are simple yet effective for outlining your script and breaking down topics into sections."⑥ That is a tool-comparison article recommending no dedicated tool at all.
2. **AI-generation tools, not structure/production tools.** Subscribr, MultiplyViews, ScriptPilot, and VidIQ's script feature all generate script text from prompts or "outlier video" patterns — they compete on writing *for* the creator, not on holding structure the creator already wrote.⑦⑧⑨ None of them touch chapters, shot lists, or handoff.

Meanwhile there's a visible DIY market of Notion/Gumroad templates — "Content Engine," "YouTube Creator OS," Ali Abdaal's own Notion-based scripting/filming-schedule templates, Thomas Frank's video project tracker — built precisely because no dedicated tool exists, and creators keep re-inventing the scaffolding in general-purpose software.⑩⑪ That volume of ad-hoc templates is itself evidence of unmet demand: people don't build templates for problems a good tool already solves.

**One partial counter-example is worth naming honestly:** StudioBinder does bridge script → shot list → call sheets → schedules, and imports scripts to auto-generate a shot list per scene.⑫ But it's built for film/TV/commercial production crews (call sheets, shooting schedules, storyboards) — not for a solo YouTube creator's actual deliverables (chapters, description, tags, thumbnail text, mock previews, captions, pronunciation). It validates the *derive-production-artifacts-from-the-script* pattern this product already bets on, without actually serving the YouTube long-video use case.

### Conclusion

Competing with Final Draft/Fade In/Celtx/Arc Studio would mean matching two entrenched file formats and six-plus incumbents for a market this product doesn't target (film/TV). Competing for YouTube scripting means occupying real white space between "just use Docs" (the default advice, in print, in 2026) and "AI writes it for you" (the entire current tool crop) — which matches this product's actual bet: structure-aware, non-AI, production-bridging writing for online video.

---

## Q2 — What do YouTube creators need in the writing→production pipeline that this product may lack?

### How serious creators actually run production

- **Idea backlog / swipe file.** A visible Notion-template cottage industry exists purely for this — "Master Swipe File," "Idea Backlog," Creator's Companion's dedicated Swipes database — described as letting creators "manage ideas collected from various channels at a glance" and apply "an idea selection framework."⑬
- **Series/episode planning.** Creators with a recurring format keep what they call a "style guide" or "channel bible" once more than one person writes, edits, or produces an episode — the same job a TV series bible does (premise, tone, format, episode breakdowns), just informally kept.⑭
- **Sponsor review rounds.** This is a documented, contractual process, not an ad-hoc one: brands are sent a script or talking points, get a defined review window (commonly "3–5 business days"), and contracts typically cap it at "one round of reasonable script revisions" plus one round on the final cut.⑮⑯
- **Filming prep / teleprompter.** Teleprompter apps are described as mainstream creator tooling ("most YouTubers use a software teleprompter app that runs on a phone, tablet, or laptop"), paired with an explicit pre-shoot checklist (battery, storage, audio/lighting test).⑰
- **B-roll planning.** Treated as its own disciplined step — batch-shoot by theme, one afternoon a week, "3x more footage than you think," shot lists of 15–20 items that "save you on filming day."⑱
- **Repurposing.** A named, systematized workflow in the creator-ops literature — "capture, mine, adapt, batch, measure" — explicitly turning one long video into shorts, a newsletter, quote graphics, and social posts, described as the standard, expected practice rather than a stretch goal.⑲
- **Editor/production handoff failure modes.** Post-production sources describe exactly the failure this product's ADR 0009 rationale already names: gaps that appear only when "metadata was stripped or overwritten during transcode," discovered only after "an editor reports a missing shot."㉑ Picture lock exists precisely because late script/picture changes "force portions of subsequent work to be redone."㉒

### Gap list against what's already shipped

The product already ships: research/Materials with used-vs-unused tracking, sections-as-outline with roles (including Sponsor read), a runtime target, chapters/description/tags/thumbnail-text with mock previews, a full Deliverables set (shot list, on-screen text, quote cards, untimed captions, pronunciation, Shorts export, read-only editor handoff), version history with branching and two-version comparison, and a one-zip Hand off. Measured against the creator-workflow evidence above, the concrete gaps are:

| Gap | Evidence it's real | Status |
|---|---|---|
| **Idea backlog / capture inbox** | Notion swipe-file/idea-backlog template market⑬ | Already named and deferred as `FR-U011` — **(no-AI-possible now)** |
| **Series/episode-level planning** (one idea shared across a script + what's cut from it) | "Style guide"/"channel bible" once >1 person touches an episode⑭ | Already an **open owner decision** in `NOW.md` (project scope), researched but not built — **(no-AI-possible now)** |
| **Sponsor-facing version marking** — a labeled snapshot sent for brand review, distinct from a working draft | Contractual review-window/revision-cap process⑮⑯ | Not built as its own concept, but the version-compare engine (`FR-U177`, shipped) already does the mechanical half — **(no-AI-possible now)** |
| **Teleprompter / cold-read display** | Mainstream filming-prep tooling⑰ | Roadmap names "Read-aloud preview" (the audio half) as unbuilt Phase 3; a pure visual scroll-through view is untouched — **(no-AI-possible now)** |
| **Filming-day checklist derived from the shot list** | Explicit "checklist so you aren't held back by surprises," batch-by-theme b-roll practice⑰⑱ | Not built; the shot list data (footage type, per-section) already exists to aggregate from — **(no-AI-possible now)** |
| **Repurposing to newsletter/podcast/shorts** | Named, systematized industry workflow⑲ | Already on the roadmap (Phase 3, "Optional repurposing") as unbuilt; strongly validated externally — **(no-AI-possible for the mechanical half** — quote cards and Shorts export already exist as inputs; full rewriting-per-platform borders on AI and is out of scope**)** |
| **Post-handoff change tracking** ("what changed since I sent the zip") | Late-change/missing-footage failure modes documented in post-production practice㉑㉒ | Not built; the same version-compare substrate used for `FR-U177` could be pointed at "state at last Hand off vs. now" — **(no-AI-possible now)** |
| **Live sponsor/editor review with comments in real time** | Multi-party review is the documented norm for sponsor deals⑮⑯ | **(inherently needs collaboration/network — explicitly out of scope for the local-first, single-writer product now)** |
| **Status/kanban pipeline across many videos** (idea → script → film → edit → publish) | Standard shape of ClickUp/Notion creator templates⑳ | Risks reproducing the Charter's named anti-goal ("SaaS dashboard aesthetic, card maze") — flag as a **candidate needing an explicit owner call**, not a clear gap |
| **Actual YouTube publish actions** (upload, end screens, cards, scheduling) | Standard creator publishing checklist practice | **(inherently needs network/API access — out of scope for a local-first writing tool)** |

The strongest, cheapest wins are the ones that reuse machinery already built: sponsor-version marking and post-handoff change tracking both ride the existing version-compare engine; the filming-day checklist is pure aggregation of Deliverables data already entered. None of these require new product laws — they're deterministic views over data the studio already holds.

---

## Q3 — Time saved or time cost?

### Where the studio genuinely saves time (grounded in what "for free" actually means here)

The single strongest time-saving claim is **structural derivation replacing manual re-entry**. This is not a hypothetical value proposition — the same pattern shows up as a selling point elsewhere in the market: StudioBinder's shot-list feature is built around "script imports generate dedicated shot lists for every scene, with scene content just a click away."⑫ That is exactly the derivation this studio does natively (chapters from sections + speaking clock; shot list one row per section; captions chunked from the same text) instead of as an import step — the writer never re-types or re-uploads anything to get the derived artifact.

Against a Google Docs baseline specifically, the honest ledger:

| Saves time / attention | Costs time / attention |
|---|---|
| Chapters, shot list, and captions are **derived once**, not manually rebuilt in a second doc — the StudioBinder pattern, done without a re-upload step⑫ | **Learning curve.** Direct testimony on Scrivener: "the main reason writers give for NOT using [it] is the steep learning curve"; "spent too much time on tutorials they didn't need"; "over 12 years... found themselves forgetting parts."㉓ Same on Notion: "users often spending more time learning and configuring than actually getting work done... only to feel that the tool is slowing them down."㉔ Katib's ~20 named concepts (Sections, Threads, Takes, Cuts, Held Beats, Promise, Tension/Spine Drift, Two Clocks, Coverage, Materials, Brief, Targets, Sponsor read, Packaging, Deliverables ×7, Versions, Comments) sit well above Docs' near-zero |
| **Packaging in one place** (title/description/tags/chapters/thumbnail-text with mock previews) instead of a second doc or spreadsheet — the exact gap creators currently DIY with Notion "Creator OS" workspaces built for "dedicated areas for ideas, scripts, assets"¹⁰ | **No real-time collaboration.** Sponsor review and editor handoff are documented multi-party processes with contractual turnaround windows¹⁵¹⁶ — Docs' comments/live-cursors are the default expectation there, and a local-first single-writer tool cannot offer it |
| **One-zip hand off** avoids the re-upload-into-a-separate-app failure this product's own ADR 0009 rationale targets, and avoids the metadata-loss/missing-shot failure documented in post-production practice²¹ | **No mobile / no capture-on-the-go.** Idea capture is exactly what the Notion swipe-file/idea-backlog template market exists to solve¹³ — this product doesn't have that surface yet (`FR-U011`, deferred) |
| **Two Clocks** (reading vs. speaking time) catches "reads short, plays long" before it becomes a filming-day surprise | **Explicit save, no autosave.** Mitigated by crash-backup, but still a cognitive habit Docs/Notion never require |
| **Used/unused research tracking** removes a manual re-check across every collected source | **Per-section ceremony** (roles, threads, sponsor marking) requires deliberate tagging before "just write" — Docs has zero setup cost |

### What makes creators abandon a specialized tool for Docs — grounded in real testimony

The abandonment pattern in the evidence is consistent and specific: it's not that Docs is *better*, it's that the specialized tool's learning investment doesn't pay off fast enough. The Notion testimony is direct: people "invest weeks or months mastering Notion's databases, formulas, and workflows, only to feel that the tool is slowing them down instead of speeding them up," and fall back to "simpler, more focused apps."㉔ The Scrivener testimony is the same shape from a different tool.㉓ Neither testimony blames a missing feature — both blame the tax paid before the tool starts paying for itself.

### Verdict — the single biggest adoption risk

**It is not the learning curve alone — it's the learning curve landing exactly where the workflow is inherently collaborative.** Sponsor review and editor handoff are the two moments in a real creator's pipeline that are contractually multi-party (defined review windows, revision caps)¹⁵¹⁶ — precisely the moments where Docs' comments and live editing are unbeatable, and where a local-first single-writer tool structurally cannot compete. A creator can absorb ~20 concepts for the parts of the job they do alone; they will not ask a sponsor's brand manager to open an unfamiliar app to leave one round of notes. That is the one place the honest ledger tips against the product as currently scoped, not the concept count by itself.

### Learnability: how many concepts before first value, and the standard remedy

The standard remedy across the products actually studied is **template-first onboarding with pre-populated sample content**, not a tutorial:

- **Notion** "does not start with a tutorial. It starts with a template gallery. The new user picks a template... and lands inside a populated document. The blocks model is taught implicitly through interaction."㉕ Onboarding is also personalized — "1 to 2 focused questions upfront... pre-load that experience with relevant templates."㉖
- **Scrivener** ships an interactive tutorial *and*, separately, a Project Templates window (Novel, Documentary Script, etc.) on first "New Project," explicitly because new users "aren't sure how they might use the Binder" — the template "gently guide[s]" structure rather than requiring it be learned upfront.㉗
- **Canva** (a third data point on the same pattern) "drop[s] new users directly into a pre-built design that doubles as a tutorial."㉖

Katib already follows this pattern for the zero-to-first-value path: `File ▸ New project ▸ Long video` seeds a Script document and "drops you in it writing" (ADR 0023, shipped) — meaning first value (getting words on the page) requires learning **zero** named concepts, matching the Notion/Scrivener/Canva template-first pattern exactly. The concept load only arrives later, when a writer reaches for Packaging, Deliverables, or the craft instruments — which is progressive disclosure by construction, not by design intent stated anywhere in the docs read for this research. That alignment is worth naming as a genuine strength, not just a lucky accident of the build order (ADR 0005's "walking skeleton first" produced it).

---

## Q4 — Untapped potential / unknown unknowns

Ranked by leverage (real external evidence of need × fit with the no-AI/data-driven/local-first law × how much of the mechanism already exists in the codebase).

**1. Series/episode management across projects.**
Evidence: creators with a recurring format keep a "channel bible" once more than one person touches an episode¹⁴; Final Draft Vault's own documentation independently converges on the exact shape `NOW.md`'s own research already recommends (a project as "a folder for all your work on a specific piece... 10 different drafts, images, video files" with a follow-up always a new container). This is already a researched, open owner decision, not a new idea — the outside evidence corroborates it rather than introduces it. **Fits:** fully data-driven, no AI, no network.

**2. Sponsor-version diffs.**
Evidence: sponsor deals run on a defined-window, capped-revision-round process (send script → brand reviews within N business days → one revision round)¹⁵¹⁶. A labeled "sent for sponsor review" snapshot, diffed against the current draft using the *already-shipped* read-only two-version comparison (`FR-U177`), would answer "what did the sponsor actually approve" for free. **Fits:** reuses shipped, no-AI machinery; no new persistence model.

**3. A filming-day checklist derived from the shot list.**
Evidence: explicit creator-tooling advice to build a pre-shoot checklist "so you aren't held back by unpleasant surprises," and to batch b-roll by theme¹⁷¹⁸. The shot list (Deliverables, shipped) already carries footage type per section — a checklist is a deterministic aggregation of data that already exists, not a new input. **Fits:** no AI, no new law, pure derivation — the cheapest item on this list.

**4. Per-section b-roll/footage coverage tracking during the edit.**
Evidence: post-production sources describe missing-footage discovery as a real, late-stage failure — "many teams only investigate missing shots after an editor reports a missing shot"²¹. The product already has the exact right pattern for this (Materials' Final-Cut-style "Unused" filter/mark/count, shipped Phase 4) — applying the same *presence-not-verdict* pattern to shot-list rows (footage received vs. not) is a proven-safe extension of an existing law, not a new one. **Fits:** matches ADR 0026's own precedent exactly; no AI, no verdict, no score.

**5. "What changed since the editor's zip" delta.**
Evidence: picture lock exists specifically because late script changes "force portions of subsequent work to be redone"²². A Hand off already stamps a source SHA-256; comparing "script now" against "script at the state of the last Hand off" via the same version-compare substrate used for `FR-U177` would surface exactly the failure this research keeps turning up. **Fits:** no AI, reuses shipped infrastructure (ADR 0021's packet engine already computes a source stamp).

**6. Arabic-first / RTL-native positioning, backed by market evidence beyond what's already known internally.**
Evidence: RTL support elsewhere in software is described as still "experimental" in actively-maintained libraries as of April 2025, and multiple current GitHub issues (2025-2026) show developer tools still lacking basic bidi handling — this is not a solved problem the industry has moved past, it is an open, current gap.㉘ Combined with the earlier finding that no screenwriting or YouTube-scripting tool surfaced in this research handles Arabic at all, the product's shipped bidi engine (exact-quote protection groundwork, RTL chrome-content split already decided) is a differentiator with unusually little competitive pressure on it. **Fits:** already built, already a stated Charter strength — this is a positioning finding, not a build proposal.

**7. Repurposing to newsletter/podcast/shorts, prioritized on the strength of external validation.**
Evidence: content-ops literature treats this as the *default*, systematized practice ("capture, mine, adapt, batch, measure"), not a stretch capability¹⁹. It is already Phase 3, roadmap-named, unbuilt. The mechanical half doesn't need AI: quote cards and Shorts-marked sections are already tagged data; a newsletter composed from the script's sections + quote cards + sources is a deterministic assembly, same shape as Packaging's derived chapters. Full cross-platform rewriting would need AI and should stay out. **Fits:** partially — the deterministic composition half fits the law; full adaptive rewriting does not and should stay excluded.

**8. Local-first confidentiality as explicit positioning for sponsor-sensitive or embargoed scripts.**
Evidence: cloud-doc research on trade-secret leaks names exactly this failure mode — "broad access, public links, old permissions... weaken a trade secret position," and once exposed "even accidentally," legal protection can be lost.㉙ A local-first tool structurally cannot leak via a stray public Google Docs link — which is a real property of an embargoed sponsor script or an unannounced series, not a marketing claim. **Fits:** this is free — it's a consequence of the local-first law already adopted, not a new feature, and worth stating explicitly as positioning rather than leaving implicit.

---

## Sources

① [Top Screenwriting Software for 2025 — Yellowbrick](https://www.yellowbrick.co/blog/screen-writing/top-screenwriting-software-for-2025)
② [Screenwriting Software Compared: The Complete Hub (2026) — ScreenWeaver](https://www.screenweaver.ai/blog/screenwriting-software-comparisons-hub)
③ [Fountain Format vs .fdx Files: Screenplay Formats Explained — Laper](https://laper.ai/blog/fountain-format-vs-fdx-screenplay-files/)
④ [FAQ — Fountain](https://fountain.io/faq/)
⑤ [WGAW Screenwriters Handbook, updated November 2025 — wga.org](https://www.wga.org/uploadedfiles/members/employment_resources/Screenwriter-Handbook.pdf); [Final Draft and WGA registration — John August](https://johnaugust.com/2014/final-draft-and-wga-registration)
⑥ [Script Writing on YouTube Examples | Advanced Guide in 2026 — StudioBinder](https://www.studiobinder.com/blog/script-writing-on-youtube/)
⑦ [Subscribr — Trustpilot reviews](https://uk.trustpilot.com/review/subscribr.ai); [Subscribr AI Review 2026 — Dave Swift](https://daveswift.com/that-ltd-life/subscribr/)
⑧ [MultiplyViews — AlternativeTo](https://alternativeto.net/software/multiplyviews)
⑨ [YouTube Channel Growth Tools 2026: AI Scriptwriting & SEO Strategies](https://aispicymarketingblogs.com/subscribr-ai-vs-vidiq/)
⑩ [Production Workflow for Creators | Notion Template](https://creatortalk.gumroad.com/l/CreatorWorkflow); [Notion Tracker Template for YouTubers and Content Creators — Thomas Frank](https://thomasjfrank.com/templates/notion-video-project-tracker/)
⑪ [Ali Abdaal on LinkedIn: script prep workflow](https://www.linkedin.com/posts/ali-abdaal_want-to-make-better-youtube-videos-its-activity-6993596136909369344-UwfP); [The Ultimate Guide to YouTube — Ali Abdaal](https://aliabdaal.com/youtube/the-ultimate-guide-to-youtube/)
⑫ [Free Shot List Software for Film & Video — StudioBinder](https://www.studiobinder.com/shot-list-storyboard/); [Free Script Writing Software — StudioBinder](https://www.studiobinder.com/free-script-writing-software/)
⑬ [MASTER SWIPE FILE — Notion Everything](https://www.notioneverything.com/templates/master-swipe-file-a-notion-template-for-creators-who-need-inspiration); [Idea Backlog Template — Notion Marketplace](https://www.notion.com/templates/idea-backlog); [Content (Database) — Creator's Companion for Notion](https://thomasjfrank.com/docs/creators-companion/databases/content/)
⑭ [What Is a Production Bible? The Complete Guide (2026) — Storyflow](https://storyflow.so/blog/what-is-a-production-bible-complete-guide)
⑮ [How to Get Sponsor Segments Approved Before Your YouTube Video Goes Live — PlayPause](https://playpause.io/blogs/youtube-sponsor-segment-approval)
⑯ [The 14-Step YouTube Sponsorship Campaign: From Brief to Live Video — Letsreach](https://letsreach.io/blog/youtube-sponsorship-campaign-process/); [YouTube Sponsorship Contract Terms Creators Need — Creators Agency](https://creatorsagency.co/blog/finance-youtube-sponsorship-contract-terms-creators)
⑰ [Teleprompter for Content Creators: The Complete Guide — Teleprompter.com](https://www.teleprompter.com/blog/teleprompter-for-content-creators); [10 Best Teleprompter Apps for Content Creators — Evelize](https://evelize.com/blog/10-best-teleprompter-apps-for-content-creators); [How To Plan, Record and Edit A High-Quality YouTube Video In One Day — Teleprompter Pro](https://teleprompterpro.com/tips/create-a-high-quality-youtube-video)
⑱ [What Is B-Roll and Why Do You Need It — Short Film Central](https://www.shortfilmcentral.com/what-is-b-roll-and-why-do-you-need-it/)
⑲ [The Content Repurposing Workflow (2026): Five Stages, Done Right — getaskube](https://getaskube.com/blog/content-repurposing-workflow); [Content Repurpose Workflow for Social Media (COPE) — PostQuick](https://www.postquick.ai/blog/content-repurpose-workflow-for-social-media-create-once-post-everywhere)
⑳ [How to Create a YouTube Content Calendar (+ Template) — ClickUp](https://clickup.com/blog/youtube-content-calendar/); [YouTube Content Planner — Notion Marketplace](https://www.notion.com/templates/youtube-planner-free)
㉑ [7 Signs Your Production Handoff Is Losing Footage — EditShare](https://editshare.com/7-signs-your-production-handoff-is-losing-footage)
㉒ [From Assembly to Picture Lock — Rough Cut, Fine Cut, and Final Cut — Filmsupply](https://www.filmsupply.com/articles/rough-fine-final-cut/); [Picture Lock — EditMentor Help Center](https://help.editmentor.com/en/articles/4992509-picture-lock)
㉓ [Scrivener Review: A Great 20% Discount (But Why I Don't Use It) — Kindlepreneur](https://kindlepreneur.com/scrivener-review/); [5 Reasons Why I'm Writing My Next Book with Notion.so Instead of Scrivener](https://entreresource.com/notion-for-authors/)
㉔ [Why Users Abandon Notion: Complexity, Limitations, and the Rise of AI Alternatives — Medium](https://medium.com/@ruslansmelniks/why-users-abandon-notion-complexity-limitations-and-the-rise-of-ai-alternatives-cba91a95b535)
㉕ [Notion's clever onboarding and inspirational templates — Appcues](https://goodux.appcues.com/blog/notions-lightweight-onboarding)
㉖ [How Notion Crafts a Personalized Onboarding Experience — Candu](https://www.candu.ai/blog/how-notion-crafts-a-personalized-onboarding-experience-6-lessons-to-guide-new-users)
㉗ [Project and Document Templates — Literature and Latte Support](https://scrivener.tenderapp.com/help/kb/features-and-usage/project-and-document-templates); [I have just finished the tutorial and am ready to begin — Literature and Latte Support](https://scrivener.tenderapp.com/help/kb/features-and-usage/i-have-just-finished-the-tutorial-and-am-ready-to-begin-what-should-i-do-first)
㉘ [Arabic support — ReportLab Docs](https://docs.reportlab.com/rl-arabic/); [Feature Request: RTL/BiDi Support for Hebrew, Arabic, and other RTL languages — GitHub (charmbracelet/crush)](https://github.com/charmbracelet/crush/issues/2311); [feat(tui): full RTL/Bidi support for Persian, Arabic, Hebrew, and Urdu text — GitHub (NousResearch/hermes-agent)](https://github.com/NousResearch/hermes-agent/issues/41454)
㉙ [NDAs and Trade Secrets for California Startups Using Cloud Tools — Alloy Patent Law](https://alloypatentlaw.com/ndas-and-trade-secrets-for-california-startups-using-cloud-tools/)
