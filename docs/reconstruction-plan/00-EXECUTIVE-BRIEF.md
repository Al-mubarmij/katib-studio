# 00 — Executive Brief

Status: complete · **Rev 2** (2026-07-25, after owner corrections) · Full evidence:
01-EVIDENCE-AND-GAP-AUDIT.md · What changed and why: 11-SECOND-ORDER-OPPORTUNITIES-AND-GAPS.md

---

## Verdict

**Deewan today is a beautifully engineered, rigorously tested museum of a product that does not
exist yet.** The craftsmanship floor is unusually high — a single transactional write door,
provenance that resolves on every computed value, honest bilingual error and degraded states, RTL
discipline enforced by CI, 841 tests green on this snapshot. But almost everything the screens
*show* is a deterministic fiction: 100 synthetic episodes, 5,000 synthetic claims, 50,000
synthetic comments, a fake provider outage banner on every page, a fake $1,983.51 cost ledger,
fake OAuth connections, fake backups. A clean install cannot even be logged into — the only way to
create the first account is to generate the demo world (verified at runtime). The writing room
cannot write, the harvester cannot persist, the settings cannot be set, and eight visible action
verbs sign an audit record while changing nothing.

The right move is not a rewrite and not cosmetics: **keep the spine, replace the world** — and by
owner decree, the replacement world contains **no fixtures at all**: if it's not real, it isn't in
the product. The synthetic corpus survives only inside the automated test suite, never reachable
from the running app.

## Owner rulings now binding on this plan (Rev 2)

- **Analytics is the point of the system** — YouTube playlist harvest, stats, comments, and
  performance analytics are core MVP, not deferred extras.
- **Every past episode has two documents — the research and the script.** A **new** episode starts
  with research only: no script, no YouTube link — a normal lifecycle state the product must treat
  as such.
- **The script is what was said on air.** The system never inspects the video; no transcription,
  ever. Aired-vs-drafted status flows from whether the episode is linked to its video.
- **No fixtures in the product.** Real data only, so the owner can diagnose what actually works.
- **New surfaces ship English chrome; existing Arabic stays exactly as it is; content is always
  Arabic.** Bilingual chrome parity returns as post-MVP polish.
- **The owner controls everything** — profile facts, prompts, gate questions, policies are all
  owner-editable. Guardrails (ceremonies, confirmations) yes; locks against the owner, no.
- **Security/auth is explicitly not an MVP concern.** The stub stays; auth remains the last
  milestone before any exposure. No effort spent on it meanwhile.
- The sample files in `fixtures/samples/san3/` are **season 1** (the "season 3" reading was a
  wrong AI inference from the folder name — kept on record as exactly the kind of assumption the
  owner-corrects-everything rule exists for).

## What is genuinely working (verified)

- Intake end-to-end: upload → resumable chunks → batch → classify → Pairing Bench → file/
  quarantine, with real persisted outcomes and real cited claims from two deterministic passes.
- Human judgment: decision queue, ceremonies, two-key, gate overrides, warn dispositions,
  comment-hide — all through one transactional write door with an append-only journal.
- Provenance: every computed value in the corpus resolves a Why panel (19,473 checked).
- The bilingual, RTL-first experience — a true mirror, enforced mechanically.
- Failure craft where it exists: bilingual problem+json with recovery hints, honest degraded
  payloads, upload stall watchdog with resume.
- The test estate: 546 API + 295 frontend tests pass; four contract gates pass; fixtures verify.

## What is misleading, overbuilt, hardcoded, or missing

- **Misleading:** fixture state presented as live operational truth (health banner, ops numbers,
  connections, costs, backups); "sign in with passkey" copy over a stub; action verbs that record
  a decision and do nothing; a Gate-Board "fix it" that lands on a read-only list; a demo world
  whose frozen clock already empties its own dashboards.
- **Missing:** first-run provisioning; any control plane (env-var credentials only, no vault);
  background jobs; harvest persistence; playlist-scoped fetch (the show is a *program on the
  shared AlarabyTube channel*, so channel harvest is wrong-by-construction); semantic memory
  (search is SQL LIKE, unnormalized for Arabic); the composer; a projector; backup/restore; real
  health/costs; **the research+script document model and the research-only episode state**.
- **Hardcoded:** the `awk-` id prefix in engine + UI code; the presenter's name inside the frozen
  vocabulary; Sudanese content pools entangled with the generator; ~28 real production files
  in-repo; a filename matcher shaped for fixture names that would miss the owner's actual files.
- **Overbuilt (relative to real data):** Planning, the Bible asset suite, floor, snapshots — they
  return only as the real data lanes that feed them land (M3–M7).

## Keep / kill / consolidate / rebuild (summary — full table in 03)

- **KEEP:** the intake vertical, decisions/ceremonies, gates, library core, Reader, search/ask,
  episodes, today — the working read-and-judge product.
- **REBUILD:** settings → a real control plane; ops → real telemetry; `/setup` → the provisioning
  wizard; the Draft tab → a composer; audience → real playlist harvest + analytics (now MVP-core);
  `/api/health` → truth.
- **REMOVE from the product:** every fixture path and surface-feeding fiction (no demo mode at
  all); transcript-flavored surfaces (no ASR by decree).
- **CONSOLIDATE:** bible↔library alias routes.
- **ADD:** first-run wizard, jobs UI, vault/provider/source settings, composer + export with
  receipts, episode↔video linking, backup/restore.

## The MVP in plain language

A fresh install on the Mac mini that the owner drives entirely from the browser: create your show,
drop the real season archives in (each episode's research + script), fix what the matcher gets
wrong, connect the YouTube playlist and watch real videos/stats/comments arrive, search and *ask*
the real archive (Arabic-normalized, then semantic with citations), start a new episode from
research alone, write its script in the composer — or have AI draft it grounded in that research
and the archive, with receipts on every assertion you can inspect, edit, reject, or retry — run
the gates, export the script with its receipts, attach the video link after airing, see
per-statement audience reaction and what it all cost, and back the whole thing up. English chrome
on new screens, Arabic content everywhere, nothing synthetic anywhere.

## Critical path and first slice

Slices **M0–M9** (07, Rev 2), ordered so the owner can black-box test after every slice:
M0 real start → M1 past archive in → M2 keys+jobs → M3 YouTube spine+analytics → M4 ask/memory →
M5 new-episode+composer → M6 AI assist → M7 analytics depth → M8 operations → M9 acceptance of the
two journeys. **First slice: M0** (bootstrap + removing the fixture path from the product).
Owner-testable from the end of M1 onward.

## Major risks

1. **M6 (AI assist) is the largest slice** — internally split: extraction first, generation second.
2. **Real-file matching quality** (M1/M3) — title-similarity suggestions must earn trust on the
   actual season-1 corpus; the Pairing Bench keeps the owner in charge either way.
3. **Real data is the only copy from M1 onward** — the minimal backup lands inside M1, not later.
4. **Single-machine SQLite + one worker** — deliberate simplicity; short transactions + watchdog.
5. **Sensitive real corpus in-repo** (`san3/`, season 1) — a rights/privacy exposure independent
   of engineering; removal from the public repo still recommended.

## Decisions still needing the owner (was five — three answered in Rev 2)

Answered by owner rulings: ~~demo corpus fate~~ (no fixtures anywhere), ~~audience scope~~ (core),
~~auth/security posture~~ (not a concern; auth last). Still open:

1. **MVP provider set** — recommended: Anthropic + one OpenAI-compatible wire (covers DeepSeek and
   local Ollama); confirm or name others. Keys arrive from you when we reach M2/M6.
2. **The season-1 real files** — import them as the first real corpus during M1 (recommended), and
   whether to remove them from the public repository.
