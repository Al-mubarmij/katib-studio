# Next-session launcher — 2026-08-29, clean shutdown handoff

The owner asked this session to stop cleanly mid-queue. It did: HEAD is the row-50
phase-1 commit (`80370d5`), tree clean, full gate green (**1202 core + 2039 studio
tests** · lint · build · size · register · a11y). This file is the entry point after
`HANDOFF.md` → `NOW.md`; it supersedes `next-session-launcher-2026-08-28.md`, whose
queue items 1–5 are all stamped DONE or IN BUILD.

## What this session landed (each its own full-gate commit)

1. **Row 63** — the Word export defines its typography (ADR 0143 addendum): Aptos /
   Sakkal Majalla, Word's own rhythm, a real Normal style, deliberate A4. `ff994ea`.
2. **Row 67 unit 2** — the inline entry flow (ADR 0145 addendum 3): Tab on a
   text-carrying act, the annotation typed in the line, Enter lifts it into the
   record; three engines green. `396bbe8`.
3. **Row 60** — closed as substantially shipped after a full re-check; dead
   `--w-motion-pulse` token removed; §B18 records the two deliberate deferrals.
   `913b783`.
4. **Row 56** — reading one keyword states its reach ("N of M sections", Excel's
   shown-and-total; the dim was already shipped as the solo-lane). ADR 0079
   addendum. `33ed14b`.
5. **Row 50 phase 1** — the linked project's birth records (ADR 0149): `sectionLinks`
   captured at derivation/promotion, the pure `linkedSectionState`, the removal
   sweep. Row 55's conditions folded into the design doc (§8). `80370d5`.
6. Also: the owner's identity CONCEPT recorded (§A14, `b57722a`) — a fused kaf/K
   glyph, "one form, two scripts"; ChatGPT's execution rejected; a Claude Design
   canvas brief is drafted in the 2026-08-28 conversation, ready on the owner's go.

## Model policy — CHECK BEFORE DELEGATING

Unchanged from the 2026-08-28 launcher: main session orchestrates lean; Sonnet takes
mechanical/research legs; Opus 4.8 (never Opus 5) the complex tier — but quota states
reset, so ask the owner what is available before the first delegation. This session
built everything in the main session and used Sonnet only for read-only
research/audit legs (one stalled and was resumed with a nudge — brief agents to
write findings early).

## The build queue (no decision needed — grounded, start in this order)

1. **Row 50, phase 2 — portability. ✓ DONE 2026-08-29 (ADR 0149 phase 2 — core 1209,
   studio 2042; the queue now leads with phase 2b below).** Closed ADR 0149's stated limits: `sectionLinks`
   serialize/parse in `ktb.ts` with strict validation, import re-keying through the
   section-id maps (the `ac2ec38` orphaned-keys pattern — both ends), and the
   `duplicateDocument` remap (today a duplicate silently DROPS the field —
   `document.ts:714` builds copies field-by-field). Tests per the design doc §6
   phase 2. Red-first on the round trip.
2. **Row 50, phase 2b — capability follows the format.** Build straight from the
   committed audit (`format-capability-leakage-audit-2026-08-29.md`): six leaks,
   each with its seam named; the `heldBeatsDeclared` pattern is the template. Start
   with the audit's own guard-test tip — Thread's Insert menu must carry no
   "Mark as a setup" row (fails today). Greyed-with-reason vs hidden per surface
   kind; every gate as pack DATA (ADR 0002).
3. **Row 50, phases 3 + 4 — the surfaces.** The per-section marker (Translations'
   staleness chip), the Inspector Script card (then-vs-now via the shipped compare
   pattern, Mark as caught up, verbatim replace greyed-with-reason, Show in Script),
   then the script-side "Used in" list. Design doc §1/§3/§6; precedent obligations
   in `precedents.test.ts`.
4. **Row 50, phase 2c — the Short's own preview** (row 55b). Audit §(d): today Short
   reuses `PreviewLens` with swapped data; the owner ruled it gets its OWN slice
   preview. Ground the form before building.
5. **Row 64 — the Export submenu.** Grounded: no real app ships a three-level chain
   (Apple: one submenu level). Recommendation on record: one flat File ▸ Export list
   now, a dialog when formats multiply. The owner has not picked — re-present once,
   then recommend-and-do per direction 4, recording the tension.
6. Later, in order: row 50 phases 5 (cross-document passage links, its own ADR),
   6 (records reconciliation — ADR 0038's dated supersession), 7 (per-written-format
   instrument sets from `research/newsletter-and-thread-tools.md` — its own ADR).

## Waiting on the owner — raise EARLY, in these words

1. **The new look** — neutral grey-black dark + derived indigo accent in both themes.
   Still no verdict. Ask with the app open.
2. **The identity mark** — the owner's fused kaf/K concept is recorded (§A14). Two
   one-liners unblock it: is the Arabic name **استديو الكاتب** really confirmed
   (the ChatGPT board claimed it; §A15's "Katib" collision may be moot if so)? And
   "go" launches the Claude Design canvas from the drafted brief.
3. **The word "Promise"** — recommendation stands: KEEP on the top bar (it is the
   field's own term); needs the yes, then the vocabulary row (§A17).
4. **Draft / Revised / Final chips** — give them a purpose or cut them (row 53).
5. **The prompter in real Safari** (row 62) — one sentence on what you see aims the
   diagnosis.
6. **The product name** — "Katib" taken on the Mac App Store (§A15); possibly
   superseded by the استديو الكاتب decision above.
7. **The Arabic sitting** — 183 first-pass strings in one table
   (`arabic-strings-review-2026-08-24.md`).
8. **The Inspector discussion** (§A13) and the File-menu/multi-document question
   (§A18).
9. **Recorded recommendations the owner may override, from this session:** row 56 —
   highlight means not-dimmed (no extra paint), section grain, single-select (ADR
   0079 addendum); row 67 unit 2 — the held beat's typed text is its intention
   whole, duration stays the composer's 1s default (ADR 0145 addendum 3); §B18 —
   the enter/exit easing split waits for the first real exit animation.

## Standing method

Unchanged: playbook §(b)/(c)/(d) (directions 1–22), CLAUDE.md's rules, the register
(`owner-feedback-2026-08-27.md`) as the durable complaint log. One build in the tree
at a time; never two gates at once; red-first; records in the same commit; commit at
green without being asked. One operational note from this session: the three-engine
e2e suite flakes under PARALLEL worker load on this machine (tooltip bottom-edge
especially) — a failure there is not a finding until re-run in isolation (ADR 0145
addendum 3 §7 records the evidence).
