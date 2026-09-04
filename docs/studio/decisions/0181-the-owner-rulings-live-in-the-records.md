# ADR 0181 — The owner's launch rulings live in the records, not only in the launch folder

**Status:** Accepted, 2026-09-04.

**Authority:** the owner's own rulings, quoted below from the documents that carry them.
This ADR does not decide anything new about the product; it gives rulings already made a
home in the records, and states plainly which of them were already recorded and which
were not.

**Grounding:** every claim in the census is a path and a line read at HEAD on this branch.
The source documents are [`../360/_archive/person-first-2026-09-01/10-OWNER-DECISIONS.md`](../360/_archive/person-first-2026-09-01/10-OWNER-DECISIONS.md)
(the D1–D14 ledger, dated 2026-08-30) and [`../360/14-GAPS-AND-POTENTIAL.md`](../360/14-GAPS-AND-POTENTIAL.md) §5
(the rulings of 2026-09-01), both filed by the 360 unit and unchanged by this one.

**Builds on:** ADR 0006 (a planning record is checked against working software before it
is written), ADR 0013 (one fact, one home), ADR 0154 (no file is written without a reader).
**Companions:** ADR 0183 (the language-equality law), ADR 0184 (the brand and the Arabic mark).

**Numbering.** 0181 is the one genuine gap below the high-water mark: `git ls-tree` over
every remote ref immediately before committing showed 0150–0180 and 0182 claimed, 0181
free. Its companions took 0183 and 0184 above the mark for want of another gap. The scan
was rerun before pushing, because several units are in flight today and a number can be
claimed while a unit is being written.

## The report, and what checking it found

`docs/studio/360/INDEX.md` files four documents under the heading **"Rulings that live
only here"** and says of them:

> Four documents state owner decisions rather than record context, and none of them is in
> `product/CHARTER.md` or in any ADR. Until that is reconciled, an owner ruling has two
> homes, which is the failure the records are shaped to prevent.

The premise is half right, and the half that is wrong matters more than the half that is
right. **Most of these rulings were already in an ADR.** ADR 0151's own status line names
D1, D4, D7, D10 and D12; ADR 0150 records D5 and the quiet-test-channel posture; ADR 0160
records D9; ADR 0117 records the licence posture and the copyright name; ADR 0155 and the
Charter carry D2. What was missing was not the rulings but **the ledger** — a single place
that says where each one lives, so that the archived file stops reading as a second
authority and starts reading as the source it is.

Five rulings, and the three of 2026-09-01, genuinely had no ADR. Those are stated below.

## The census

Every row of the ledger, its status in the records at HEAD, and where it now lives. A row
marked **here** is stated as a decision in the next section of this ADR.

| Ruling | Recorded at | Verdict |
|---|---|---|
| Language equality (2026-08-28) | ADR 0151 (the site's half, with `apps/web/scripts/parity-gate.mjs` as its guard); **ADR 0183** states the law itself | already said, now widened |
| Launch staging — English content first, Arabic as its own authored release | ADR 0151 Context | already said |
| The app on phones — the honest wall (2026-08-28) | ADR 0150 | already said |
| Licence file (§A15) | ADR 0117 | already said |
| Crash "wipe everything" hatch — refused (§A16, 2026-08-28) | `reference/open-questions-archive-2026-09.md` §A16 | already said |
| MOET trademark search — waived (2026-08-29) | nothing | **here** |
| D9 — repo home | ADR 0160 | already said |
| Deployment staging — a quiet test channel, not the launch (2026-08-29) | ADR 0150 Status and Context | already said |
| D1 — public, free, no gate | ADR 0151 status line and §"Pricing and Download are deliberately absent" | already said |
| D2 — never positioned as a script or video app | `product/CHARTER.md` "What it is"; ADR 0155 | already said |
| D3 — the Arabic release date, deferred | ADR 0151 Context (with D11) | already said |
| D4 — Latin slugs on both trees | ADR 0151 status line; the shipped Astro config | already said |
| D5 — the Arabic mark استديو الكاتب | ADR 0150 §4; ADR 0152 Context; **ADR 0184** carries it into the Charter | already said, now in the Charter |
| D6 — the Arabic display face, deferred | nothing | **here** |
| D7 — analytics on the public site only, never the app | ADR 0151 status line and addenda | already said |
| D8 — Google Workspace, no Microsoft 365 | nothing | **here** |
| D10 — a product-led About page | ADR 0151 | already said |
| D11 — the app's Arabic chrome and the Arabic website, deferred | ADR 0151 Context; `FEATURE-REGISTER.md` `FR-U216`; **ADR 0183** settles the Charter's wording | already said, now consistent |
| D12 — brand-first | ADR 0151; ADR 0152; `360/11-VOICE-AND-GUARDRAILS.md` | already said |
| D13 — the repository stays private | nothing (ADR 0160 moved the repository to GitHub without stating its visibility) | **here** |
| D14 — a proof sample that does not identify the owner | ADR 0151 | already said |
| Show Arabic work visually in month 1 (2026-09-01) | nothing | **here** |
| Create the YouTube channel (2026-09-01) | nothing | **here** |
| Defer email capture (2026-09-01) | nothing | **here** |

## The rulings this ADR states

Each is quoted from its source, with the source's own emphasis, so that no later reader
has to open the archive to know what was decided.

**The trademark search is waived.** From the ledger's "Already decided" table, 2026-08-29:

> **Waived by the owner** ("I don't care, I have the domain, I'm launching on web").
> Recorded honestly: the residual risk (the Katib كاتب Mac app name conflict) stands
> unexamined, by choice — revisit only if the owner ever files for protection

`open-questions/A-waiting-on-the-owner.md` §A15 already records the Mac App Store
collision as a live consideration for the licence and the name. It stays open there; what
this ADR settles is that the *search* is not going to be run, so no unit should wait on it.

**D6 — the Arabic display face is not chosen yet.** 2026-08-30:

> **D6 — The Arabic display face: DEFERRED to the Arabic build (owner ruling,
> 2026-08-30).** Not chosen now. The English-first type system is built with the Arabic
> display face as a one-line swap, so choosing it later touches nothing else.

The candidates the brand document names — Amiri and Markazi Text, with Reem Kufi as a
deliberately different register — are the starting set for that side-by-side, not a
decision. The product's own Arabic content face, Noto Naskh Arabic, is settled and
unaffected.

**D8 — the mailbox is Google Workspace.** 2026-08-28:

> **D8 — Mailbox provider: DECIDED (owner ruling, 2026-08-28) — Google Workspace Business
> Starter; no Microsoft 365 in any form.**

`hello@` is the single user and admin; `support@`, `security@` and `dmarc-reports@` are
send-as aliases. This is why `apps/web` writes `hello@katibstudio.com` and why the bundled
GoDaddy Microsoft plan sits unused with auto-renew off. The runbook stays where it is,
[`../360/_archive/person-first-2026-09-01/13-EMAIL-GOOGLE-WORKSPACE.md`](../360/_archive/person-first-2026-09-01/13-EMAIL-GOOGLE-WORKSPACE.md);
this ADR carries only the ruling.

**D13 — the repository stays private.** 2026-08-30:

> **► CONFIRMED (owner, 2026-08-30): stays private** — brand-first (D12) makes the personal
> agentic-dev proof moot for now; revisit if/when the owner ever chooses personal
> visibility.

ADR 0160 made GitHub the working repository and said nothing about its visibility, which
left the private-repository posture resting on nobody's record. It rests here. Two live
consequences the records already carry: branch protection on a private repository needs a
paid plan, and `docs/studio/360/INDEX.md` lists what would carry over into a public
history if the posture ever changes.

**The three rulings of 2026-09-01.** From `14-GAPS-AND-POTENTIAL.md` §5, which post-dates
the ledger:

> 3. **Show Arabic work visually in month 1 — DECIDED YES (owner).** And the assets
>    already exist: the live site ships real screenshots with Arabic in them (the
>    tutorial's Arabic, the station crops), reusable directly for the bilingual-proof
>    posts (`10`, week 4). No new production needed.

> 4. **YouTube channel — DECIDED: create it.** The open piece was *how to produce video
>    without filming and without AI-slop generation* — that is being grounded in its own
>    research pass; see §6 below.

> 5. **Email capture / newsletter — DEFER** (§3.4): premature in a low-traffic quiet
>    build, and consistent with the studio record ("no email list in the plan").

The first of these binds this repository: the Arabic screenshots the launch reuses are the
site's own, so a change to `apps/web`'s image set is a change to a launch asset. The other
two are outside the repository and are recorded so that no session invents a newsletter
signup or a channel plan the owner has already ruled on.

## Where the line falls: a ruling moves, a runbook task does not

`14-GAPS-AND-POTENTIAL.md` §5 holds eight items. Three are rulings and are above. The other
five — the confirmed handles and the Facebook username's suspected typo, founder
amplification, the `/links` page, platform verification spend, and adding TikTok to the
site's footer — are launch-runbook tasks, not decisions about the studio. They stay in the
360 folder, which is their reader and is reachable from `CLAUDE.md` through its own
`INDEX.md`. **A ruling belongs where the studio makes decisions; a task belongs where the
task gets done.** Moving the tasks too would put the launch runbook in the ADR folder,
which is the fragmentation these records exist to prevent.

One of the five does name work in this repository — the site's footer and its schema
`sameAs` list X, Instagram, LinkedIn and Facebook but not TikTok. This unit changes no
application code, so it is left open on purpose and recorded as such in
[`../open-questions/B-left-open-on-purpose.md`](../open-questions/B-left-open-on-purpose.md).

## The three questions

**Does it augment the writer?** Not directly, and this ADR does not pretend otherwise. It
augments the writer at one remove, which is the only claim the evidence supports: the
records exist so a later session does not undo a decision the owner already made, and on
2026-08-20 the owner wrote that failure into `CLAUDE.md` as the reason the record must
match the app. A ruling with no ADR is exactly the shape that failure takes.

**Does it follow the studio's soul and purpose?** Yes. ADR 0013's "one fact, one home" and
the ADR folder's own rule — "a decision is written once and never silently dropped or
rewritten" — are the whole argument. It also refuses the easier version of this unit:
re-stating rulings that already have a home would have created the second home the report
complains about.

**Is it verified and grounded?** Yes, and the verification changed the answer. The report
said none of the four documents was in any ADR; reading the ADRs found most of them there,
which is why this ADR is a census with five additions rather than four new records of
things already recorded.

## Consequences

- `docs/studio/360/INDEX.md` and the four source documents gain a pointer to the ADR that
  now carries each ruling. Nothing in the 360 folder is deleted, thinned or reworded.
- The §B row the 360 unit parked inside its own `INDEX.md`, because `OPEN-QUESTIONS.md`
  was at budget and being split, is closed by this unit rather than filed. The split
  landed as ADR 0168 and the row's question is answered here.
- `roadmap.md` gains nothing: this unit schedules no work, and the file stands 59 bytes
  under its 48,000-byte budget, so a row would have forced an archiving pass belonging to
  whichever unit actually needs the space.

## Stated limits

- **Written, not executable.** No guard detects a ruling that lives only in a reference
  folder. The reachability guard (ADR 0154 rule 5) proves a file has a reader; it cannot
  tell a decision from a description. A person reading a new document and asking "does
  this decide something?" is the only check, which is why the answer to this one is a
  census a later reader can re-run rather than a claim they must trust.
- **The census is true at this HEAD.** It reads the ADRs on this branch and the base it
  branched from. Units in flight today may land rulings of their own; a row that goes
  stale is corrected in the ADR that makes it stale, not by editing this table silently.
- **One tension is recorded and not resolved.** ADR 0117's copyright line names the owner
  by legal name, while D12 keeps the owner off every public brand surface. They do not
  collide — a licence file is a legal notice, not a marketing surface, and D12's own text
  is about the About page, the schema and the proof sample — but no record said so until
  this sentence. If the owner reads the two as one posture, §A15 is where that is settled.
