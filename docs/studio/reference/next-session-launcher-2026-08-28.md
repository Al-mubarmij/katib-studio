# Next-session launcher — 2026-08-28, clean shutdown handoff

The owner asked this session to stop cleanly after the teaser unit. It did: HEAD is
the teaser commit (`f10e665`), tree clean, full gate green (1191 core + 2014 studio
tests). This file is the next session's entry point after `HANDOFF.md` → `NOW.md`.

## Model policy — CHECK BEFORE DELEGATING

The quota split changed twice on 2026-08-28 (playbook §(d) directions 19 and 22, and
the fuller story in memory `owner-model-policy`). The last standing split: **the main
session orchestrates lean; Sonnet takes muscle/mechanical units; Opus (4.8, never
Opus 5) takes complex units.** Quota states reset — ask the owner which models are
available before the first delegation, and take their latest word.

## The build queue (no decision needed — grounded, start in this order)

1. **Row 63 — the Word export's typography.** The export sets NO font, NO Normal
   style, NO spacing, and silently defaults to A4 — `exportDocx.ts` never passes a
   `styles` option (`research/docx-export-typography-standards.md` proved it with a
   real generated file; the entry carries the target values for BOTH languages,
   including the Arabic `w:bidi` mechanics and Microsoft's own Arabic faces). The
   PDF is owner-accepted — do not touch it. Medium unit; red-first on the emitted
   XML. **► DONE 2026-08-28 (ADR 0143 addendum), gate green, register row stamped.**
2. **Row 67, unit 2 — the inline entry flow.** The design's part 1.2
   (`reference/inline-syntax-design-2026-08-28.md`): type the annotation IN the
   line (Comment first, then on-screen text, pronunciation, held beat), Tab/Enter
   grammar, text lifts out into the record. Unit 1 shipped (`c0f7cf1`); §B17 lists
   what it left open. COMPLEX — the day's model split sent this tier to Opus.
   **► DONE 2026-08-28 (ADR 0145 addendum 3), gate + three engines green, built in
   the main session; §B17 item 1 closed, register row stamped.**
3. **Row 60 — the motion/hover polish pass.** Grounded in
   `research/interaction-craft-and-polish.md` (incl. the 2026-08-28 native-desktop
   extension with exact Fluent numbers). Pattern-level, extends the shipped
   `--w-motion-*`/`--w-press-*` token families. The known gaps are listed in the
   entry (F1 tooltip census done via ADR 0142; F2 toast motion; E1 `::selection` —
   partly shipped since; re-check against HEAD first). **► DONE 2026-08-29: the
   re-check found this gap list fully stale — everything named is shipped and
   guarded; row stamped, dead pulse token removed, §B18 records the two pieces
   deliberately left open.**
4. **Row 56 — keywords as highlight-and-dim.** Grounded in
   `research/keyword-filtering-presentation.md`; needs a short implementation spec
   (map the dim/indicator mechanics onto the shipped canvas decorations) before the
   build — the honest gap: no single tool ships this exact combination, assemble
   from the named neighbours, with the visible "N of M" filter indicator.
   **► DONE 2026-08-29 (ADR 0079 addendum): the spec found the dim already shipped
   (solo-lane); the stated count built; row stamped.**
5. **Row 50 — the linked project.** Owner-approved WITH conditions (register row
   55): per-format feature availability as pack DATA, a Short gets its own preview,
   per-format instrument sets. FIRST fold row 55's conditions + 
   `research/newsletter-and-thread-tools.md` into
   `reference/repurposing-link-model-2026-08-27.md`'s build phases, THEN build.
   **► IN BUILD 2026-08-29: conditions folded (design doc §8), phase 1 shipped
   (ADR 0149 — the birth record, the pure states, the sweep); phase 2
   (.ktb/duplicate/import) next, then the gating phase 2b.**
6. **Row 64 — the Export submenu.** Grounded: no real app ships a three-level
   chain; Apple says one submenu level. Recommendation on record: one flat
   File ▸ Export list now, a dialog when formats multiply. The owner has not picked
   — re-present once, then recommend-and-do per direction 4, recording the tension.

## Waiting on the owner — raise EARLY, in these words

1. **The new look.** The dark theme is now neutral grey-black and the accent is a
   derived indigo in both themes (Stripe/Linear's own lane — the full reasoning is
   `research/accent-derivation-for-katib.md`, ADR 0148 addenda). The owner rejected
   two earlier passes and delegated the choice to grounded research; they have NOT
   yet said the shipped result feels right. Ask directly, with the app open.
2. **The word "Promise".** Research found "Promise" IS the field's own term for the
   title/thumbnail commitment (`research/creator-vocabulary-video-promise.md`), so
   the recommendation flipped the owner's lean: KEEP it on the top bar; the marks
   stay Setup/Payoff. Needs the owner's yes, then the `vocabulary.test.ts` row
   (§A17). The NESTED promise ledger is ruled and still needs its model design
   (register rows 41/57).
3. **Draft / Revised / Final** (the chips in the right panel): they save but no
   other screen shows or uses them — give them a purpose (library card? Hand off?)
   or cut them (register row 53's open bullet).
4. **The prompter in real Safari** (row 62, reopened): still broken after the first
   fix; the harness cannot drive real Safari. One sentence from the owner on what
   they see (Play does nothing? starts then sticks?) aims the next diagnosis.
5. **The product name** — "Katib" is taken on the Mac App Store; blocks logo work
   (§A14/§A15 tail; five logo directions already written up).
6. **The Arabic sitting** — 183 first-pass strings in one ready table
   (`reference/arabic-strings-review-2026-08-24.md`); nothing Arabic ships first.
7. **The Inspector discussion** (§A13) — opened via the row-53 audit; the owner's
   further reading of the right panel is still pending.

## Standing method

Unchanged: playbook §(b)/(c)/(d) (directions 1–22), CLAUDE.md's rules, the register
(`owner-feedback-2026-08-27.md`) as the durable complaint log — rows 1–67 exist;
every open item above is also stamped there. One build in the tree at a time; never
two gates at once; red-first; records in the same commit; commit at green without
being asked.
