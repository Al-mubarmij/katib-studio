> **SUPERSEDED (2026-07-31)** — start at
> `docs/phase-evidence/HANDOFF-WORKBENCH-ERA.md`, the current handoff.
> Still binding here: §2 constraints, §4 inventory, §5 refused list.

# HANDOFF — the full-solution mandate (2026-07-30, final)

Supersedes every earlier handoff (`HANDOFF-pre-augmentation-20260730.md` is
history; `docs/PRODUCT-INTENT-JOURNEY.md` is SUPERSEDED — do not treat it as
spec). Read the memory file `deewan-owner-rulings` before any code: today
added six binding ruling blocks (pragmatism, product/workbench,
channel-access, Hermes, extend-intent, and this document's picks).

## 0. What the next session must do — IN THIS ORDER

1. **Design before implementing.** First deliverable is a full-solution
   design: take everything in §4–§6, integrate it with what already exists
   (§1), resolve the known inconsistencies (§7), then cut it into phases
   where **easy/cheap ships first** and everything converges on the
   priority: **the owner sits down with a research document and leaves with
   a good script.** Present the phased design briefly, then build.
2. **Use subagents aggressively, tiered by model**: **Sonnet** for coding
   lanes, **Opus** for thinking/design/review lanes, **Fable** for the most
   complex work (prompt engineering for Arabic/Sudanese-dialect passes,
   cross-cutting design, anything touching live data semantics). Parallel
   lanes must own disjoint files; the orchestrator reviews every lane
   report and runs `bash tools/ci.sh --fast` between waves.
3. The owner authorized adding **cheap gap-fillers / missing bridges /
   high-ROI items** without asking (see §6 for the ones already
   identified) — but nothing from the refused list (§5), ever.

## 1. Where the code stands (verified at handoff, not assumed)

- **Gate: `bash tools/ci.sh --fast` fully GREEN** (497 API tests, client
  suite, fixture determinism, strings/contrast/invariants, typecheck,
  eslint). Full `npm run e2e` (3 projects) has NOT run this era — run once
  early, with dev servers STOPPED (Playwright uses fixtures/out; it must
  never touch the live store).
- The ceremony/theater era is GONE: decision contract 76 → **13 types**;
  nav is exactly 6 areas (Today, Episodes, Library, Audience, Operations,
  Settings); Planning/Bible/insights/workspace/Gate-Board/passes/people/
  config-shells/decisions-queue all deleted; costs read real journal
  `cost.recorded` events.
- Working today: declared episode filing (`/episodes/new`, title-only OK);
  per-episode Audience panel + Documents section; claims with
  `ep`/`doc_id`/`doc_role` + filters (177 rows); Arabic-normalized
  full-text search + deterministic Ask; comments (625) with video filter;
  **declared-first harvest** (linked video ids ARE the harvest; channel
  sweep only opt-in) with stats snapshots; backup API + UI (restore =
  CLI); vault with 3 connected providers (DeepSeek + Anthropic + YouTube,
  lifetime model spend $0.000023 — the engine is idle, use it);
  **UI-less endpoints waiting for the workbench**:
  `GET /api/episodes/{ep}/research-vs-script`, `GET /api/corpus/concordance`.
- Env: no git (recommend `git init` with `var/` ignored — owner hasn't
  ruled; keep recommending, never do unasked). Snapshots in `var/backups/`
  predate both of today's waves — **take a fresh tar snapshot first**.
  API (:8787) does not hot-reload; web (:5173) HMR. Login `monz`.
  **NEVER touch `var/`** — real production data. Live-store writes from ad
  hoc scripts get blocked by the permission classifier — drive the
  product's own UI/API instead (Phase-0's re-harvest went through the real
  "Harvest now" button).
- Data reality: 7 episodes filed (of **40–45 existing** — all have
  research + script + aired video); 5 episodes fully linked with real
  stats/comments; 15 channel-sibling videos harvested (they are the
  benchmark set — label "unlinked channel video", never "not the show").

## 2. Hard constraints (violating any of these = redo)

- **The show does NOT own its YouTube channel** (AlarabyTube network).
  PUBLIC data only, forever. Dead: OAuth/Analytics (retention, CTR,
  traffic sources, watch time), community tab, replying/pinning,
  playlist/end-screen CONTROL, publish timing. Alive: any **deliverable
  handed to the network team** (subtitle/caption files, chapters text in
  the description, end-screen/playlist suggestions inside the production
  sheet). The description IS owner-controlled — chapters + SEO live there.
- Rejected outright: script→article, podcast, sponsor/money features,
  X API (Hermes instead), ChatGPT-Plus-as-app-engine (Plus = the owner's
  personal tool; the app uses the vault APIs — real cost is single-digit
  $/month).
- The "MIT research" layer stays dead: no truth-state taxonomy, no
  correction-propagation formalism, no evidence ledger, no versioning
  journeys, no claims-verification epistemology (dead schema columns like
  `evidence_state` stay unrendered — do not revive). The entire rigor
  budget is two rules: **(1) AI output is labeled AI and is editable/
  deletable; (2) re-runs never resurrect what the owner fixed or deleted.**
- Anti-automation ≠ anti-AI: constraints govern WHEN things run
  (owner-triggered, capped, visible, editable) — never WHAT AI does.
- Never inspect video/audio (script = what aired, by ruling). No
  auto-posting anywhere. No standing queues to clear. No guessing identity
  (declaration only). Flat entity index (no relation graphs/timelines).
  Simple draft pane (no Word competitor). Kept per ruling: pasting a video
  link ⇒ aired; owner title + video public title stored side by side.
- **Peer radar amendment (owner, final message): the OWNER declares each
  source — a channel, a playlist, a similar video, or a title/description
  search — and NOTHING harvests or runs until the owner approves it.**
- **Reels: no real YouTube traffic — they publish to Facebook/Instagram/
  TikTok** (Telegram also mentioned earlier). External tracking is
  conditional on feasibility per platform; investigate, don't promise.

## 3. The product — the weekly Episode Workbench

Owner's own definition; this is the value center ("without this there's no
magic — literally nothing else matters"). Goal: **>100K views/episode**;
the owner's scope = research→script, title, thumbnail words, description,
reels, production directions.

1. Upload research → declare it the **current episode** (30s, exists).
2. **Workbench opens**: research digested into sections; facts/numbers
   pinned for exact transfer; fusha quotes marked (script is spoken in
   Sudanese dialect — the fusha original becomes an on-screen quote card);
   corpus memory (said-before + unused past research on these topics);
   audience memory (what viewers asked/said on these topics); jokes-library
   matches; craft framing (hook, sections, callbacks — best practices as
   suggestions, never gates).
3. **Owner writes in a simple draft pane** beside the map; assists inline;
   AI drafts a section only on request, labeled; copy/export everywhere;
   Word is the escape hatch, never required.
4. **Packaging pass**: titles + thumbnail words + description → checks;
   reels suggestions (caption + title each); production sheet (sections,
   quote cards, pronunciation, asset list, chapters text) — exported for
   the team.
5. Post-air (exists): link video → harvest → audience data feeds next week.

**Past vs current**: the 40–45 past episodes are FUEL — bootstrap once,
deep-analyze once, never "manage". The weekly current episode is the only
thing worked on.

## 4. The complete approved inventory (owner-picked, cleaned and grouped)

### A. Foundation & data
- **Back-catalog bootstrap** — bulk declaration table (title → research
  file → script file → video URL) + one-click "make an episode from this
  channel video." Zero guessing. Multiplies everything; owner session ~1hr.
- **Velocity tracking** — regular public harvests → views-over-time per
  episode; first-48h velocity vs final views across own + peers.
- **Peer-channel radar** — owner-declared sources ONLY, approve-before-run
  (§2): niche topic surges, which titles/thumbnail texts pull views,
  saturation check ("3 channels covered this — here are their angles,
  here's the one nobody took").
- **Reels linking** — declare each published reel (FB/IG/TikTok/Telegram)
  against its parent episode; track performance where fetching is feasible
  so reel-picking becomes measurable craft.

### B. Workbench core
Research digest (sections/facts/quotes) · corpus memory panels (wire the
existing research-vs-script + concordance endpoints in) · audience memory
panel · draft pane · on-request AI section drafts (labeled) ·
copy/export · **current-episode state** (which episode is active).

### C. Writing assists (all cheap, all suggestions)
- **Register translator** — fusha↔dialect in the show's voice (learned
  from the scripts); also reverse for description lines.
- **Cold-read simulation** — model as first-time viewer, section by
  section: confused/bored/hooked/would-click-away; can play personas (the
  skeptic, the diaspora viewer, the Sudan newcomer). Synthetic retention —
  exists before recording, which real retention never could.
- **Runtime/pacing estimator** — the host's own words-per-minute
  (durations ÷ script lengths), applied per section while writing.
- **Number-transfer check** — research says 6,870, script says 6,780 →
  caught before air. Typo insurance, not verification bureaucracy.
- **Research gap audit** — "stats-heavy, no human story, no
  counter-argument — your strongest episodes had all three."
- **Voice consistency** — flags a section drifting formal/fusha.
- **Sensitivity read** — on-demand, against an owner-curated sensitivities
  list; points, never blocks.
- **Promise tracker** — on-air commitments extracted from scripts ("you
  said part 2"). Audiences never forget; now the host doesn't either.

### D. Packaging & deliverables (everything the owner hands over)
- **Titles + hooks** grounded in own + niche performance; **clickbait-gap
  check** (title promise vs script delivery).
- **Thumbnail words + thumbnail brief** — occasional vision pass over the
  niche's top public thumbnails → grounded composition guidance ("single
  face, high contrast, 3 words, number visible").
- **Description SEO** — Sudanese-dialect-aware keywords; description is an
  owner-controlled lever and where suggested-feed traffic is won.
- **Chapters** — section timestamps as description text (retention+search).
- **Subtitles** — the script IS the transcript: Arabic caption file, plus
  **English subtitles** (one translation pass) as a deliverable the network
  can upload. Note: YouTube can auto-sync an uploaded transcript, so
  unsynced text files are still valid deliverables.
- **Reels suggestions** — segments + caption + reel title each, for
  FB/IG/TikTok.
- **Production sheet** — sections/directions, fusha quote cards,
  pronunciation guide for foreign names, **editor's asset list** (per
  section: research link, what it shows, where it belongs — b-roll, maps,
  the chart behind the number; credits list writes itself), end-screen/
  playlist suggestions. Export as one document (.docx — the team lives in
  Word); optional delivery straight to the team's Telegram/WhatsApp
  (delivery only, never an approval bot).

### E. Audience intelligence (public comments, dialect-aware prompts)
- **Comment intelligence** — on-demand per video or across the show:
  themes, requests, questions, sentiment, best quotable lines.
- **Debate map** — cluster the real argument positions on a divisive topic
  so the script engages actual objections, not strawmen.
- **Misunderstanding detector** — comments that misread a point →
  clarification candidates + phrasing lessons.
- **Mailbag assembler** — best unanswered questions across all episodes,
  by theme → ready episode outline.
- **Audience corner** — best comments worth answering on air (in-script).

### F. Show memory & analysis
- **AI episode brief** — "I'm thinking of doing X" → one page from corpus +
  audience data: said-before, unused research, audience asks, similar-
  episode performance, angles not taken, candidate hooks/titles. (The
  workbench's opening move; also usable standalone at topic-picking time.)
- **Semantic Ask** — "have I talked about this?" by meaning (embeddings
  seam exists in `engine/models.py`); same layer powers jokes matching.
- **Jokes & recurring bits** — owner-curated jokes/puns/community-insights
  library + a small mining pass over scripts (recurring bits, callbacks)
  cross-checked against comments quoting them back; suggestions placed
  against each new research. Plus sibling libraries: catchphrase bank,
  sensitivities list, audience personas, visual-gag bank, parking lot —
  same capture-and-match machinery. **Quick-capture inbox** (Telegram bot →
  library) so capture costs one message.
- **Formula card** — living profile of what the top-quartile episodes
  share (opening type, story-to-stat ratio, length band, jokes/minute);
  **hook taxonomy** of the show's own cold opens ranked by performance.
- **Compilation candidates** — best segments about X across all episodes,
  from scripts — cheap content between originals.
- **Predictions scoreboard** — on-air predictions logged from scripts →
  "what I got right/wrong" recurring segment.
- **Follow-up detector** — a past topic re-enters the news → what you said
  then, what's new, what the audience asked after. **On-this-day / story
  arcs** — anniversary resurfacing; multi-episode threads with
  "previously on" context in the workbench.
- **Flat entity index** with one-click merge-undo (no graphs).

### G. Prediction & tracking (honest, small-n aware)
Expected-views **ranges** for a topic (own history + declared benchmark) ·
**title memory** (candidates vs chosen vs public views — after 15–20
episodes it's private data on what makes this audience click) · **72h
post-mortem card** (opt-in, public data: views vs expected band, top
comments, one carry-forward) · **Monday digest** (opt-in single message:
numbers, top comments, own-audience trends, topic suggestions).

### H. Connectors
- **Hermes/Grok socket** (owner's design): vault token + probe +
  owner-triggered + cached; Deewan asks structured questions ("what's
  moving in Sudanese X discourse around: …"), Hermes answers via Grok
  (owner's X Premium), answers labeled "via Hermes/Grok" + timestamp.
  Build it as a **generic external-agent connector** — Hermes is instance
  #1.
- Quote cards double as ready X posts (owner's personal use).

## 5. Refused — never build (verified against every owner statement)

Channel-control anything (OAuth/Analytics/community-tab/replying/pinning/
playlist-control/end-screen-control/publish timing) · channel Shorts as a
reels target · script→article · podcast · sponsor/money features · X API ·
ChatGPT-Plus as engine · truth-state taxonomy / correction-propagation
formalism / evidence ledger / versioning journeys / claims-verification
epistemology · ceremonies, roles, queues, two-key, gates that grade the
owner, recommendation engines that commission topics · video/audio
inspection · auto-posting · repeat-commenter standing surface · deep
entity relations/timelines · in-product Word competitor · filename/title
guessing of any kind.

## 6. Gap-fillers the orchestrator adds (owner pre-authorized cheap/high-ROI)

1. **Script sections as a shared model** — chapters, pacing, reels,
   asset-list, quote cards, and cold-read ALL need the script split into
   stable sections. Build ONE sections model; six features ride it.
2. **Harvest cadence** — velocity tracking requires regular snapshots: an
   opt-in scheduled harvest (visible, capped, receipted — the one
   automation velocity needs), default OFF, plus a staleness note on Today.
3. **Prompt registry** — every model pass shares one Sudanese-context/
   dialect-aware system preamble + per-feature prompts in one place; the
   owner may edit (it lives in Settings, not in the daily flow).
4. **Model routing** — DeepSeek for bulk/cheap passes (digest, themes),
   Anthropic for nuanced Arabic craft (register translator, cold-read);
   caps already exist in the vault.
5. **Inline cost meter** on the workbench (cost.recorded events already
   exist) — trust through visibility.
6. **.docx export** for brief + production sheet (python-docx) — the team
   lives in Word.
7. **Snapshot-before-wave** discipline; keep recommending `git init`.

## 7. Known inconsistencies to resolve in the design pass

- The old `/episodes/$ep/workspace` is deleted — the workbench takes a
  fresh route; **EpisodePage stays the record** (audience + documents
  sections), the workbench is the WRITING screen for the current episode —
  don't duplicate panels between them.
- `research-vs-script` + `concordance` endpoints have no UI — they belong
  inside workbench memory panels, not standalone pages.
- Claims schema still carries dead verification columns — leave unrendered.
- `comments.author_hash` stores a raw channel id — rename or hash when
  convenient; don't build identity features on it.
- Jokes library: decide fresh simple table vs the old empty
  `registry_entries` — prefer fresh and simple; the old registry pages are
  honest-empty Library placeholders.
- Library's empty registries (entities/timeline/registry/snapshots/floor)
  are placeholders — entities fills via §4F; the others stay honest-empty
  until something real needs them (or remove tiles if they confuse).
- The two rigor rules (§2) need one enforcement point in every new model
  pass (label + no-resurrect) — build it into the pass runner once.

## 8. Phasing directive (the design pass finalizes; these are the anchors)

- **Workbench first.** The owner must experience research-in → script-out
  as early as possible; corpus panels may light up progressively.
- **Bootstrap parallel** (owner-driven hour; unblocks all density features).
- Cheap/no-dependency assists ship with the workbench skeleton (pacing,
  number-check, register translator, clickbait check, cold-read, gap
  audit, pronunciation).
- Density-dependent features follow bootstrap (formula card, hook taxonomy,
  prediction ranges, debate map, misunderstanding detector, compilations).
- Feasibility-research features last (reels external tracking, thumbnail
  vision pass, Hermes wiring — needs the owner's Hermes endpoint details).
- Subagent tiering per §0.2; disjoint files; full gate between waves; the
  fixture-guard pattern (`ceremony type cut from the contract (2026-07-30
  diet)`) is the precedent for any future contract change; after contract
  edits: `npm run generate` → `export_openapi.py` → `npm run fixtures` →
  full gate.

## 9. First actions, in order

1. Fresh code tar snapshot into `var/backups/` (both waves unsnapshotted).
2. Stop dev servers → one full `npm run e2e` (3 projects) → triage.
3. Design pass (Opus/Fable lanes): the full-solution architecture over
   §4+§6, resolving §7, phased per §8 — present briefly to the owner.
4. Build wave 1 of the design: workbench skeleton + cheap assists +
   bootstrap UI (Sonnet lanes).
