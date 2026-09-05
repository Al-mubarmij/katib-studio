# DEVIATIONS

The deviations log referenced across the codebase (`paths.py` resolves it as
`DEVIATIONS_LOG_PATH`, and ~15 source files cite specific `D-###` entries). The
file had never been committed; this re-establishes it as the living home.

**What belongs here:** any place the implementation departs from the spec
(files 01–16) or from a naive reading of a contract — with the reason, so the
next reader sees a decision, not an omission. Deviations that **block
production** are marked ⛔ and cross-referenced to
[`PRODUCTION_SETUP.md`](./PRODUCTION_SETUP.md).

Entries below are reconstructed from the in-code annotations that cite them.
Where an entry is cited in code but its prose was lost, it is marked
_(reconstructed)_; keep amending here going forward rather than only in comments.

---

## Production-blocking deviations (⛔ — resolve before a public deploy)

### ⛔ D-004 · Passkey auth is stubbed
`api/deewan_api/auth/credential_provider.py` ships `StubCredentialProvider`:
login accepts any username already present and `active` in the users table, with
no WebAuthn assertion verification. WP0/dev environments have no real origin, so
real WebAuthn (spec 14 §1) could not run. The `CredentialProvider` protocol is
shaped so `auth/webauthn.py` drops in later touching nothing else (see
`routers/auth.py`, `LoginPage.tsx`). **Prod needs a real provider + RP config.**
→ PRODUCTION_SETUP.md §Auth.

### ⛔ D-010 · Reads are unauthenticated; only writes are gated
`auth/dependencies.py`: every `GET` in this API resolves without a session
(`get_current_user_optional`), by design for the fixture/dev surface. Writes
(`POST /api/decisions`, `/api/artifacts`, `/api/actions/{verb}`) require a user
and an authority. **Prod must decide read-side gating** (the whole app is behind
one owner today; multi-tenant or public-adjacent deploys need read auth too).
→ PRODUCTION_SETUP.md §Auth.

### ⛔ D-SEC1 · Dev session secret
`DEEWAN_SESSION_SECRET` defaults to `dev-insecure-secret-change-me`
(`paths.py`). Session cookies are HMAC-signed with it. **Prod must set a real
secret** or every session is forgeable. → PRODUCTION_SETUP.md §Secrets.

### ⛔ D-DATA1 · The catalog is fixture-generated; there is no engine yet
The read-model catalog (`fixtures/out/catalog.sqlite`) is produced only by
`fixtures/generate.py`. Real analysis (the 104 passes) and the YouTube harvester
are not built, so all videos/comments/claims/findings/runs/costs are synthetic.
Ingestion of real `.docx` **is** real (`ingest/` + `busclient.intake.create_batch`),
and API writes are reflected via the overlay merge — but nothing produces new
*analysis*. → PRODUCTION_SETUP.md §Engine, §Harvester.

### ⛔ D-003 · E2E fakes the engine with viewport + UA
`app/playwright.config.ts`: the RTL/theme/bidi E2E projects set a viewport and
user-agent rather than driving a second real browser engine. Adequate for
layout/mirroring gates; **not** a cross-engine guarantee. A real
Safari/WebKit run belongs in the WP8 hardening pass.

---

## Product / IA decisions (not blocking)

### D-009 · Runbook renders operator detail safe only on a private network
`RunbookPage.tsx`: shows operational specifics that are safe on the private
LAN/Tailscale deploy and unsafe on a public origin. Tied to D-010 — revisit both
when read-side auth lands.

### D-011 · `/ops/runbook` and `/help` have no spec-03 route allocation
Spec 03's route map never allocates paths for the operator runbook or in-app
help, though specs 15/16 call them pages. They live under `/ops/runbook` and
`/help` (`router.tsx`) — the area a person is already in when they need them.

### D-014 · `claims?state=` matches either `evidence_state` or `status`
`ClaimsPage.tsx` / `read_models/claims.py`: a bare `?state=` filter resolves
against either column server-side, so one filter control drives both facets
without the URL having to name which.

### D-022 · WP1 string table built rather than hand-listed
`tools/add-wp1-strings.mjs`: WP1 chrome strings were generated into the table
rather than hand-authored one by one. _(reconstructed from citation)_

### D-023 · QueueCard shows real age, not fabricated queue metrics
`components/QueueCard.tsx`: where fuller queue analytics aren't in the payload,
the card shows item age (which is real) instead of inventing a number.

### D-WP-series · Per-phase build decisions
`D-0WP6A/B/C`, `D-0WP7A–G`, `D-0WP8F`, `D-0WP9B`, `D-0WP10A/B/D`, `D-0WP11A/B`
are build-time decisions annotated at their call sites (routing table shape,
alias rules, empty-table deferrals, comment-body withholding, etc.). Each is
documented inline where it's cited; grep the ID to find its rationale. Notable:
- **D-0WP7G** — `/settings/feeds` was deferred while its table was empty (later
  built once seeded).
- **D-0WP9B** — `/bible/coverage` aliasing was withheld while its target had no
  rows (later added).
- **D-0WP11A** — a `hidden` comment keeps its body (curators must review a hide);
  only *status* withholds a body by construction (invariant 16 §4.9).

### D-024 · Sections are a function of the text, not a stored model
`engine/sections.py`: the workbench stores no outline or section table.
Sections are recomputed on every read by splitting the current script text on
heading lines and blank-line blocks, and six features (chapters, pacing, reels,
quote cards, cold-read, asset list) consume that one function. A persisted
outline maintained beside the text was rejected: it goes stale the moment the
text is edited and gives the owner a second thing to keep true. Consequences:
the owner reshapes sections by editing headings, and nothing may be attached to
a section by `idx` across edits — the stable-key question is open (see
`phase-evidence/DESIGN-workbench-20260731.md` §7).

### D-025 · The workbench draft pane saves explicitly; there is no autosave
`routes/workbench/WorkbenchPage.tsx` + `POST /api/artifacts`: saving is Save
button / Ctrl-S only, with a localStorage crash copy offered on reopen.
Debounced autosave was specified and then removed — every save creates a new
artifact version, so autosave would bury the owner's real checkpoints under
machine-made ones and make version history useless for "what did I have before
lunch". The localStorage copy covers the crash case autosave was there to
protect against.

### D-026 · The scheduled harvest is deferred, not missing
`engine/harvester.py` + `TodayPage.tsx`: the workbench era ships a manual
"Harvest now" button and a staleness note ("last harvest N days ago") with no
scheduler at all — not even the opt-in, default-OFF one an earlier draft of the
design carried. Owner overlay: nothing runs unprompted. A scheduler is a
standing background actor with its own failure, cost, and receipt surface, and
it gets built only if the owner reports that clicking is the actual bottleneck.
Read the absence as a decision.

### D-027 · Workbench-era UI strings are English-only
`app/src/locales/en.json`: new chrome keys for the workbench, bootstrap,
prompts, and bits surfaces are added to `en.json` only; `ar.json` receives
nothing (the i18n lint already permits en-only keys on new surfaces). Owner
ruling: Arabic UI is deferred entirely this version — English chrome, Arabic
content. Contract `ar` fields *are* still populated, with the English text,
because the contract generator rejects empty ones; that is the parity gate being
satisfied, not a translation, and it should not be mistaken for one.

### D-028 · Direction change: English-first is now the permanent stated priority (2026-08-09)

> **Superseded in one word, 2026-09-04 (ADR 0183).** The owner's language-equality law of
> 2026-08-28 rules that "Shipping English content first is a *sequence*, not a hierarchy;
> the structure never records it," so this entry's **permanent** no longer stands. What
> does stand is everything else below: the UI is built in English today, and the Arabic
> interface is deferred until the owner asks for it (ruling D11, 2026-08-30; `FR-U216`),
> not removed and not promised. `docs/studio/product/CHARTER.md` principle 7 was amended
> the same day to read the seam rather than the priority.

**Owner decision, binding on every spec/doc file.** The project was framed as
"Arabic-first, bilingual" with hard constraints in several governing documents
("an English-only build is not a valid intermediate state"; "Arabic is a
first-class build target" — `README.md`, `spec/01 T5/D2/§9.6`, `spec/12 §8.6`,
`spec/13 §2`, `spec/16 §4.5/§7`). That direction is reversed:

- **New direction: English-first, bilingual-capable.** The UI is built and
  finished in **English only** for now. A full Arabic UI is **deferred and
  optional** — pick it up later if needed, not a current or committed-roadmap
  requirement.
- **This is a chrome/priority change, not a capability removal.** Writing and
  editing episode content in **both Arabic and English** remains fully
  supported. The bilingual/RTL/bidi infrastructure (i18n tables, logical CSS,
  `<Bidi>`/`<Ltr>` primitives, RTL icon-mirroring manifest, contrast/lint gates)
  stays in the codebase, working and tested, as dormant capability — none of it
  was removed.
- This formalizes and makes **permanent** what D-027 and reconstruction-plan
  posture **O1** (`docs/reconstruction-plan/02-PRODUCT-MODEL-AND-PRINCIPLES.md`
  §"Language posture") had already scoped as a temporary MVP-era relaxation
  ("bilingual chrome parity returns as post-MVP polish"). It is no longer
  temporary or scheduled to auto-revert; it is the stated priority until a
  future owner decision says otherwise.
- Superseded by this entry, in place, with inline pointers back here: `README.md`
  (intro + "What this is not"), `spec/01-product-thesis-and-corrected-direction.md`
  (T5, D2, §9 success criterion 6, plus a top-of-file supersession note),
  `spec/02-information-architecture.md` §7, `spec/12-design-system-and-visual-language.md`
  §8.6, `spec/13-ux-writing-content-standards.md` §2, `spec/15-implementation-phases-and-acceptance.md`
  (doctrine line), `spec/16-claude-code-implementation-contract.md` (mission
  statement + §4.5/§7/§10), `spec/MANIFEST.md` (standing assumptions),
  `docs/reconstruction-plan/01-EVIDENCE-AND-GAP-AUDIT.md` (new §12),
  `docs/reconstruction-plan/02-PRODUCT-MODEL-AND-PRINCIPLES.md` (§1, language
  posture O1). Code: `app/src/lib/i18n.ts` header comment corrected to match its
  own `DEFAULT_LANG = 'en'` (which was already English via D-027 — only the
  comment was stale).
- **Not touched, deliberately:** no bilingual/RTL/bidi code was deleted; `var/`
  (real user data) was not read or modified; no code change was made beyond the
  `i18n.ts` doc-comment correction, since the runtime default was already
  English.

---

### D-029 · Studio merge — the 10 owner-call decisions (2026-08-10)
**Owner decisions resolving the 10 OWNER-CALL rows of the Studio feature-cull
decision sheet** — the plan to graft a `/studio` writing surface into this app.
The sheet's §7 defaults are accepted except where noted.

Three-system framing (owner's words): **Deewan** = this repo (`deewan-local`),
the app being finished; **the Studio clone** = an external prototype at
`http://100.91.137.50:5200/studio` whose writing surface is being borrowed and
rebuilt here (it persists nothing); **"Katib Studio"** =
`…/My Drive/Projects/script-studio-project`, a greenfield planning project
(principles only, no product code).

1. **Audience memory stays OUT of the writing surface.** Stats + the 5
   comment-driven passes live on the episode record, not beside the draft.
2. **AI cost meter OUT of the writing surface.** Spend visible under Finish /
   `/ops/costs` only.
3. **AI is on-demand only; human-authored auditions first.** Reaffirms the
   binding "nothing runs unprompted" rule — AI is always available but produces
   only when invoked, never auto-suggests. The alternatives/"Auditions" record
   shape is built around human edits first; AI-origin auditions join later.
4. **Pass line = default.** Inside the writing surface: register-shift, voice
   consistency, sensitivity, cold read. Behind Finish: all packaging,
   production, audience passes.
5. **Dismissed AI items go to the Cut Floor** (visible, revisitable), not silent
   suppression.
6. **Entity Canon: RESERVED as a named high-value build, not retired** (overrides
   §7.6's quieter "park"). Pursue the already-designed but writerless RES-10
   subsystem — `entity_dossier` (per-episode memory + contradiction strip via
   `contradicts_ep`), `entity_mentions`, `entity_relations`,
   `entity_merge_candidates`. Owner-confirmed architecture (matches schema
   intent): deterministic retrieval on the read side (already working) + a model
   workflow that extracts/relates/summarizes — one-time backfill over the back
   catalogue, then weekly — machine-proposed and human-confirmed, never
   auto-adopted (`detected_by_run` / `curation_state`). Purpose: on new research,
   surface what the show already said about an entity, fill gaps, catch
   contradictions. Prerequisites: stable segment IDs (sheet §5.1) + back-catalogue
   bootstrap. Fallback if the full dossier proves heavy: entities as hyperlinks
   in the research doc opening a left-panel card.
7. **Timeline explorer: RESERVED.** All dated events across the whole show merged
   into one chronology (`timeline_events`), tied to entities via
   `timeline_event_entities`. Same one-system-as-#6 reasoning; high ROI for a
   history show.
8. **Episodes board: KEEP but REWORK the cards** (modifies §7.8's "keep as-is").
   Studio runs ~1 week per episode and mostly post-research, so stage-only cards
   are weak; cards should track the content to-dos for the episode in flight.
   Multi-user is a secondary motivation.
9. **Build a minimal backup-restore UI** — closes the one safety-net hole
   (restore is CLI-only today).
10. **Telegram quick-capture into the Beat Inbox: CUT entirely** (overrides
    §7.10's "defer"). Rationale: this is to be a professional desktop/web app
    without unconventional capture configs. **OPEN/parked:** whether to also
    remove Telegram's other touchpoints (notifications, quick-approve, file-drop
    fallback per README) is not yet decided.

Sequencing (unchanged from the sheet §6): backup + bootstrap the back catalogue →
stable IDs / anchor model → Studio shell + Write on the real save model →
Reference → Arrange → Cut Floor → Auditions → Finish → Beat Inbox.

---

### D-030 · Anchor-model & Studio open questions resolved (2026-08-10)
**Owner: "all recommended."** Resolves the open questions in
`docs/studio-merge/01-anchor-model-design.md` §12 and `02-studio-build-spec.md` §6.

Owner taste calls:
- **Heavy edits favor continuity.** On a heavy rewrite, anchors re-attach
  automatically and the affected blocks get a non-blocking "review" chip — no
  confirm-modal (consistent with the no-ceremony stance, D-029).
- **Research-comprehension passes live in Reference mode.** `digest`,
  `research_gap_audit`, `jokes_match`, `jokes_mining`, `episode_brief` are
  available while writing, in the Reference panel — they read research, not the
  packaging chores Finish owns. Refines D-029 #4.
- **Backup restore = one-click confirm + warning**, no typed reason/justification
  (single owner).

Technical defaults (owner delegated; adopt unless revisited):
- Anchor **every** block, including fallback/preamble blocks (not only
  heading-bounded sections).
- Anchors seed at `current_version` only; not backfilled across historical versions.
- `#b<K>` anchors are attachment/trace only for now — not routed as deep-links yet.
- `wb_suppressions` stays content-hash-keyed (never re-keyed to anchors); the
  anchor fingerprint and `ar_norm` share `textnorm.normalize_ar`.
- Cut Floor / Auditions each get their own type in `contracts/decision-types.json`;
  Auditions use a new `anchor_ref`-keyed table, never `wb_pass_results`.
- Auto-cut `why_cut` default: a neutral, owner-editable system label.
- Restore endpoint ceremony tier = `confirm`.

---

## Route-map gaps closed after the fact (Phase 10)

Three `refs.py` full-path targets pointed at unrouted pages and landed on the
not-found; now built (`/audience/videos/{id}`, `/ops/passes[/{id}]`,
`/intake/quarantine/{id}`), and `motif-field` was repointed from the 404-ing
`/library/registry/motifs` to `/library/registry?view=motifs`. Every full-path
`refs.py` target now resolves to a registered route.
