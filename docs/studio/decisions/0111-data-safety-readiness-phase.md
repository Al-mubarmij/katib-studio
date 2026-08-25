# 0111 — Data-safety readiness: the phase, adopted and grounded

**Status:** Accepted (2026-08-25, owner directive — the owner set this phase as a session goal
and directed it be shipped end to end without further prompting). Executes the deployment
assessment's own first "do next" item
([`../reference/deployment-and-potential-assessment-2026-08-23.md`](../reference/deployment-and-potential-assessment-2026-08-23.md)
§11 item 1: *"Make data safe … Nothing public before this."*). Grounded by ONE batched pass
(per CLAUDE.md's ground-a-phase-in-one-pass rule):
[`../reference/data-safety-grounding-2026-08-25.md`](../reference/data-safety-grounding-2026-08-25.md)
(the binding build spec) and
[`../research/local-first-data-safety.md`](../research/local-first-data-safety.md)
(the sourced corpus entry).

## Context

The studio is local-first: every writer's work lives in this browser's IndexedDB and nowhere
else. Three measured facts make that a silent-loss risk (assessment §8 items 1 and 3 — its
top-ranked unknowns): **Safari evicts all script-writable storage, IndexedDB included, after
seven days of Safari use without a visit** (installed home-screen web apps run on their own
seven-day usage counter instead — the WebKit blog's own wording, cited in the corpus entry);
**clearing site data permanently deletes everything, in every browser**; and the app ships
**no web-app manifest, no service worker, and never calls `navigator.storage.persist()`**.
The only net today is the manual `.ktb` export. The stop boundary in `NOW.md` authorized one
initiative (the mobile shell, ADR 0110); the owner's 2026-08-25 directive authorizes this
phase as a second, and the owner's live decision outranks the written record (CLAUDE.md).

## Decision

Five grounded features ship as **four self-contained, gated, committed units, each with its
own ADR**, in the grounding spec §0's dependency order (plumbing → shell → surface → backup):

1. **ADR 0112 — Persistent storage + the full-storage answer.** A silent
   `navigator.storage.persisted()` check on boot; ONE `persist()` request tied to the
   writer's first explicit Save (a real gesture — web.dev/Dexie's documented timing, not a
   boot-time nag); denial and unsupported reported honestly, never re-asked on a loop. Plus
   quota resilience: the durable save path names `QuotaExceededError` distinctly and answers
   with a specific, actionable notice instead of the generic save-failure text.
2. **ADR 0113 — PWA installability.** `vite-plugin-pwa` (`generateSW`), a minimal honest
   manifest, and `registerType: 'prompt'` — an update never silently replaces what the writer
   is looking at (ADR 0003/0011's own value); the update offer rides the one existing notice
   system. Installability is the highest-leverage Safari-eviction mitigation.
3. **ADR 0114 — The honest storage surface** (ADR 0004). A plainly-labeled status-bar fact
   beside the existing save state, a Help topic saying in plain language where work lives and
   what "persistent" does and does not cover (Safari's counter named specifically), and
   Preferences ▸ Backups gaining real facts. Form transcribed from Google Docs
   (beside-the-title status), Excalidraw (help-area disclaimer), and draw.io
   (at-the-decision-point warning) — see the corpus entry §4.
4. **ADR 0115 — The automatic safety copy.** A `.ktb` safety copy written to a
   writer-chosen, remembered folder (File System Access API) with each explicit Save, a small
   rotation kept, and an honest reminder-toward-manual-export fallback where the API does not
   exist (Safari, Firefox). **This reconciles with ADR 0011, it does not violate it**: the
   save contract is unchanged — an explicit Save is still the only durable checkpoint, and
   the safety copy is a byproduct OF that checkpoint, not a new autosave clock. It also
   reverses the Preferences ▸ Backups pane's recorded "no backup folder, no backup
   frequency — deliberately" stance, which ADR 0115 must supersede with a dated note, never a
   silent prose edit.

Two orchestration decisions taken here, both open to owner override:

- **Interim app icon.** The manifest needs real icons and the repo ships no mark of any kind.
  Rather than block the phase or invent a brand, unit 2 ships a plain **letterform icon
  transcribed from already-shipped identity** — the app's own title initial in the app's own
  display face on the app's own paper/ink theme tokens (the letter-mark convention Google
  Docs/Notion-class apps use). It is explicitly provisional: the real identity mark is an
  owner decision and is recorded as this phase's one owner-only residual.
- **Cadence and rotation get a named precedent check.** The grounding pass called the backup
  design an honest synthesis; Scrivener's own automatic-backup preferences ("back up with
  each manual save", "keep only the most recent N", a chosen folder) appear to match it as a
  single real product. Unit 4 verifies this against the Scrivener manual and records it in
  the corpus entry before building — if verified, the design is a transcription, not a
  synthesis.

## Consequences

- Nothing here changes what a Save means (ADR 0011), adds any score or verdict (ADR 0004 —
  the status is a labeled fact), or hardcodes project-type behavior (the phase is
  browser-safety plumbing, universal by nature — the spec states this scope boundary
  explicitly).
- Each unit lands with its records in the same commit; the assessment's §11 item 1 is marked
  done only when all four have shipped.
- The phase deliberately does NOT include: sync, accounts, or any server — those remain the
  assessment's separate, later tiers.
