# DESIGN — Episode Workbench era (2026-07-31)

_Amended after adversarial review (same day). This file is the current truth;
where it differs from the pre-review draft, this wins._

The full-solution design mandated by `HANDOFF-NEXT.md` §0.1. Integrates §4+§6
over the existing substrate, resolves §7, phases per §8. Owner overlay
(2026-07-31): pragmatism first; e2e-working beats feature count; manual where
automation is expensive; every operation owner-triggered and individually
skippable; failures isolated; **English chrome only this version** — Arabic UI
deferred entirely: new UI keys go to `en.json` ONLY (the i18n lint already
allows en-only keys on new surfaces) and nothing is written to `ar.json`.
Contract `ar` fields are still filled — with the English text — because the
generator requires them non-empty. Content stays Arabic. (→ D-027.)

## 1. Design principles (binding on every lane)

1. Every AI feature is a **button** → a job → a **labeled AI result card**.
   No pipelines, no chains. One pass failing degrades one card, nothing else.
2. Rigor budget (the only two rules): AI output is labeled AI and **editable +
   dismissable end to end** (owner edits persist and win over the raw output);
   re-runs never resurrect what the owner dismissed (suppression by content
   hash). Enforced ONCE in the workbench pass runner.
3. Nothing runs unprompted — **no exceptions**. Harvest is a manual button plus
   a staleness note; no scheduler ships at all (§7, → D-026).
4. Copy/export everywhere; Word is the escape hatch. Deterministic assists
   (sections, pacing, number-check, chapters) cost $0 and never call a model.
5. New decision types this era: **five** (contract goes 13 → 18). No other
   contract growth.
6. Sections are a FUNCTION of the draft text (deterministic split), never a
   stored model. Owner controls sections by editing their text. Six features
   ride this one function. (→ D-024.)

## 2. Data model (all overlay tables, contract-declared, init-on-connect)

Tables added to `contracts/read-models.json`, DDL via `read_models/schema.py`,
initialized by `busclient/workbench_store.py:init_workbench_schema(conn)`
registered in `store.py:_init_schema` (pattern: `init_harvest_schema`).

- `wb_pass_results`: id PK, ep, pass_id, status(ok|degraded), output_json,
  `edited_json` (owner-corrected items; wins over `output_json` wherever a
  result is read), model, tier, cost_usd, input_hash, run_ref, superseded(0/1),
  created_at.
- `wb_prompts`: id PK (prompt key), title, body, updated_at, is_default(0/1).
  Seeded lazily from `engine/prompts_default.py`; owner edits win.
- `library_items`: id PK, kind(joke|catchphrase|sensitivity|persona|
  visual-gag|parking-lot), text_ar, note, tags, created_at, updated_at,
  deleted_at NULL.
- `declared_sources`: id PK, kind(channel|playlist|video|search|reel),
  target, label, ep NULL, platform NULL, approved_at NULL, created_at,
  removed_at NULL. (Peer radar + reels declarations. NOTHING harvests a
  source without approved_at — owner approval is a separate explicit act.)
- `wb_suppressions`: id PK, pass_id, ep, content_hash, created_at,
  UNIQUE(pass_id, ep, content_hash). Deterministic assists share this table
  under synthetic pass ids (e.g. `number-check`), so a $0 finding is as
  dismissable as a model one.
- `wb_embeddings`: doc_id, chunk_idx, text, vector BLOB, model, dims,
  created_at, PK [doc_id, chunk_idx, model] — the semantic-memory layer
  (added post-amendment by the semantic lane; indexed via CLI, read by
  `/api/ask?mode=semantic`).
- Current episode = `engine_config` key `workbench.current_ep`. No table.

## 3. Write door (5 new decision types, one contract edit)

| type | ceremony | payload (verb = same id) |
|---|---|---|
| `workbench-current` | none | `{ep\|null}` → engine_config set |
| `library-item` | none | `{op:create\|edit\|delete, id?, kind, text_ar, note?, tags?}` |
| `source-declare` | none | `{op:create\|edit\|remove\|approve, id?, kind, target, label?, ep?, platform?}` |
| `ai-feedback` | none | `{op:dismiss\|restore\|edit, pass_id, ep, content_hash, text?}` |
| `prompt-edit` | none | chosen `save`\|`reset` + `{key, title?, body?}` → wb_prompts upsert / revert-to-default |

All family `production` except `source-declare` (family `system`), all
reversible, authority `owner`-level per existing map. Effects implemented in
`busclient/actions.py:_apply_effect`, same transaction as the decision row.
`ai-feedback` `op:edit` writes `edited_json`; `op:dismiss` writes
`wb_suppressions`.

Draft saves need NO new type — `POST /api/artifacts` already versions `body_ar`
per doc. A research-only episode has no script doc to version, so the draft
pane's first save goes through a new **`start-script` option on the existing
`episode-edit` type**, which creates the script doc and its v1 artifact; every
save after that is a plain artifact version. Pass runs need NO new type —
`job-start` exists.

## 4. Pass framework (the one enforcement point)

`engine/workbench_passes.py`: registry `WB_PASSES: {pass_id: WbPass}` where
`WbPass = (pass_id, title, tier, provider_pref(deepseek|anthropic), prompt_key,
build_input(ctx)->str, parse(raw)->items)`. Runner:
1. build input (episode docs via read models; comments; libraries),
2. resolve prompt (wb_prompts row else prompts_default),
3. route provider: `model_provider_for_connection(provider_pref)` FIRST —
   the pass's stated preference is honored when that provider is connected;
   `select_model_provider()` is the fallback only, not the entry point,
4. `provider.complete(...)` under existing caps ($10/provider default,
   token ceiling) — `ModelUnavailable` → degraded result row, never fabricated.
   **Long-output passes (digest, register_translate, english_subtitles) run
   chunked per section** (the §4 sections function) and merge; a chunk that
   hits the token ceiling makes the whole result `status=degraded` and says so
   — output is never silently truncated,
5. parse leniently (JSON-ish; store raw always),
6. drop items whose sha256(normalized text) is in wb_suppressions for
   (pass_id, ep) — the no-resurrect rule,
7. insert wb_pass_results (supersede prior for same (ep, pass_id)),
   emit `cost.recorded` (existing shape) — cost meter lights up for free.

Reading a result applies `edited_json` over `output_json` per item, then the
suppression filter — label/edit/dismiss/no-resurrect all live here and nowhere
else. Job kind `workbench-pass` in `jobs.py:JOB_KINDS` (params: pass_id, ep;
never secrets). Runs via existing `job-start` verb; progress/cancel/receipts
for free.

Model passes (phase 1 set): digest, register_translate, cold_read,
clickbait_gap, research_gap_audit, voice_consistency, titles_pack,
thumbnail_words, description_seo, comment_themes, english_subtitles,
sensitivity_read (uses library_items kind=sensitivity), jokes_match
(keyword/ar_norm matching v1; embeddings later). `english_subtitles` ships
*registered* in P1 but is surfaced as a P2 deliverable beside its export.

Deterministic assists (no model, no job — plain GET). Each returns a content
hash per item, so its findings are dismissable through `ai-feedback` under the
assist's pass id and are filtered on read exactly as model results are:
- `engine/sections.py`: split latest script artifact (or any doc) by Arabic/
  markdown heading lines + blank-line blocks → [{idx, heading, text,
  word_count}]. THE shared model for chapters/pacing/reels/quote-cards/
  cold-read/asset-list.
- pacing: own-corpus words-per-minute (linked videos' durations ÷ script word
  counts; honest fallback shown as "assumed 140 wpm" when corpus lacks
  durations) applied per section.
- number-check: reuses fact-key extraction (`engine/passes.py` regexes) over
  research vs draft; flags near-miss numerics (6,870 vs 6,780).
- chapters: sections + pacing → "00:00 العنوان" description text block.

## 5. API surface (new reads; writes go through the door)

- `GET /api/workbench` → {current_ep, episode, has_research, has_script,
  harvest_staleness_days}
- `GET /api/episodes/{ep}/sections` (`?doc_id=` override)
- `GET /api/episodes/{ep}/pacing`
- `GET /api/episodes/{ep}/number-check` — also the **research-coverage** read
  the workbench corpus panel uses for the current episode: it scores the
  live draft text the pane holds, not the last saved artifact.
- `GET /api/episodes/{ep}/passes` → registry + latest results, edits applied,
  suppressions applied (the workbench panels' single feed)
- `GET /api/library-items?kind=` · `GET /api/sources?kind=`
- `GET /api/episodes/{ep}/velocity` → views-over-time from video_stats
  snapshots (+ `GET /api/velocity/videos` for the benchmark set)
- `GET /api/episodes/{ep}/export/production-sheet.docx` (python-docx;
  sections + directions + quote cards + asset list + chapters text)
- `GET /api/episodes/{ep}/export/transcript.txt` (+ `?lang=en` after the
  english_subtitles pass ran — file from its stored result)

The two aggregate reads — `GET /api/workbench` and
`GET /api/episodes/{ep}/passes` — **degrade per entry, never whole-response**:
a broken episode row or an unparseable stored result becomes one entry marked
degraded; one bad row must not blank the workbench.

Router files: `routers/workbench.py` (sections/pacing/number-check/passes/
workbench/library/sources), `routers/velocity.py`, `routers/exports.py`.
`main.py` inclusion is done by the orchestrator only (merge point).

## 6. Web app (English chrome; new UI keys in `en.json` only)

- Route `/episodes/$ep/workbench` under Episodes (nav stays 6 areas).
  Two-column: left the MAP (accordion panels: Research digest · Corpus memory
  (coverage + concordance search) · Audience memory · Libraries · Packaging ·
  Production), right the DRAFT PANE (textarea; word count; copy/export).
  **Saves are explicit only** — Save button / Ctrl-S → `submitArtifact`
  versioning, plus a localStorage crash backup offered on reopen. No debounced
  autosave (→ D-025). First save on a research-only episode goes through
  `episode-edit` `start-script` (§3).
  Corpus panel: for the current episode it shows **live-draft** coverage from
  the deterministic endpoint; the research-vs-script comparison renders for
  aired episodes only.
  Every panel: honest empty state; per-assist Run button (job-start);
  result cards labeled AI (model · cost · time · copy · **edit** · dismiss ·
  re-run). Inline cost meter sums `wb_pass_results.cost_usd` for this episode;
  `/api/costs` stays an Operations surface, not a writing-room one.
- Today: "Current episode" card → workbench; manual **"Harvest now"** button
  and a harvest staleness note.
- `/episodes/bootstrap`: bulk declaration table (title → research file →
  script file → video URL). Confirm submits **one `episode-intake` decision per
  row**, not one bulk decision — a malformed row fails alone and the other
  fifty land. Plus "make an episode from this video" on unlinked channel videos
  in Audience.
- `/settings/prompts`: list wb_prompts, edit body, "reset to default"
  (`prompt-edit`).
- `/library/bits`: library_items CRUD, kinds tabbed. **P1, not later** —
  sensitivity_read and jokes_match have nothing to read without it.

Four new routes this era (`/episodes/$ep/workbench`, `/episodes/bootstrap`,
`/settings/prompts`, `/library/bits`); `refs.py` registers `lib-` and `wbr-`
as routeless kinds.

## 7. Phases (each ends e2e-usable; later phases need approval only where marked)

- **P1 (now)**: schema+contract · pass framework · prompts + `/settings/prompts`
  · deterministic assists · workbench UI + draft pane + corpus/audience panels ·
  phase-1 model passes · bootstrap UI · current-episode state · cost meter ·
  Today card · `/library/bits`. → The owner's loop works: research in → write
  with assists → packaging suggestions → copy out.
- **P2**: production sheet .docx (sections + directions + quote cards + asset
  list + chapters + **end-screen/playlist suggestions** + **pronunciation
  guide** for names and places) · transcript exports + the english_subtitles
  deliverable · reels suggestions + reel declarations · comment intelligence set
  (themes/questions/quotables/mailbag/audience corner) · **copy-as-X-post** on
  quote cards · AI episode brief · promise tracker · jokes library matching +
  a jokes **mining** pass over past scripts (distinct from jokes_match) ·
  velocity chart at **day granularity** ("views by day 2", never "48h" —
  snapshots are daily and the label must not overclaim) · **"last week" card**
  on Today (a card the owner reads when they open the app, not a Monday digest
  message) · 72h post-mortem card (opt-in).
- **P3 (post-bootstrap density)**: peer radar (approve-before-run) · formula
  card · hook taxonomy · debate map · misunderstanding detector ·
  compilations · predictions scoreboard · follow-up/on-this-day · expected-
  views ranges · title memory · entity index fill · semantic Ask
  (embeddings over `OpenAICompatProvider.embed`).
- **P4 (feasibility-gated, needs owner input)**: Hermes generic external-
  agent connector (endpoint details) · thumbnail vision pass · reels
  external tracking per platform · Telegram quick-capture/delivery.
  Manual fallbacks exist for all four meanwhile.

**Scheduled harvest: deferred indefinitely** (it was P2, including as an opt-in).
Manual "Harvest now" plus the staleness note IS the shipped answer; a scheduler
gets built only if the owner reports that clicking is the bottleneck (→ D-026).

**OPEN — decide when the production sheet is built (P2)**: per-section owner
annotations (asset list, directions) need a stable key. Section `idx` shifts
whenever text above it is edited, so annotations would silently reattach to the
wrong section; the likely answer is a hash of the heading text, but it is not
decided and nothing should persist a section reference until it is.

## 8. §7 inconsistencies — resolutions

- Workbench = fresh route `/episodes/$ep/workbench`; EpisodePage stays the
  record; no duplicated panels (workbench links to the record, embeds only
  memory panels).
- Coverage + concordance render ONLY inside workbench memory panels. No
  standalone pages. research-vs-script is the aired-episode view; the current
  episode gets live-draft coverage instead.
- Dead claims verification columns stay unrendered.
- `comments.author_hash`: leave as-is this era; no identity features on it.
- Jokes: fresh `library_items`, registry_entries untouched.
- Empty Library registries: untouched this era (entities fills in P3).
- Rigor rules: enforced once, in the workbench pass runner (§4) — label, edit,
  dismiss, and the no-resurrect filter all live at that one point.
