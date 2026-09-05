# Dismissed findings — what happens AFTER the dismissal

**Provenance:** Claude Sonnet 5 · subagent · 2026-09-04

**Index summary** (moved here verbatim from `INDEX.md` on 2026-09-05, the index's own one-line-per-entry rule, ADR 0154: the index has a byte budget it was about to fail; the shorter row now in the index points here): a DISCOVERY pass on the life of an "ignore"/"dismiss" decision afterwards: GitHub's three sibling alert families (code scanning, Dependabot, secret scanning) each with a different dismissal-reason vocabulary and a different extra life-after-dismissal mechanic (future-analysis suppression, an `auto_dismissed` state, a continuously rechecked `validity` fact); SonarQube's dismissed issues that reopen themselves on the next scan and a documented cross-branch desync bug; Snyk's ignores as a time-boxed lease (30-day default) stored in a version-controlled `.snyk` file; ESLint's `reportUnusedDisableDirectives`, which flags a dismissal gone STALE rather than a problem still there; and Word/Google Docs/Grammarly's three different dismissal-scope tiers (session, document-and-forever, account-and-every-surface). Four converging axes: storage medium, scope, resurfacing trigger, and whether the dismissed set is itself a visitable, auditable list. Checked 2026-09-04

**The question.** When a writer or developer sets a finding aside — "ignore," "dismiss,"
"not a problem," "leave it" — what happens to that decision AFTERWARDS, in real shipping
software: where it is stored, how long it lasts, whether it is visible again, whether it
can be reversed, whether it reopens on its own, and who else can see it happened.

**What came from the corpus already.** `fix-from-a-findings-list.md` (2026-09-04) covers
the ACT of dismissing — the verbs and scopes at the moment of dismissal (Word's "Ignore
once" vs. "Stop checking for this"; Google Docs' "Ignore"/"Ignore all"; Grammarly's
"Dismiss"/trash icon; the finding that dismiss vocabulary is not standardized even inside
one vendor). It also notes, as an open gap, whether a dismissed row is removed from the
list or kept with a completion marker, not confirmed either way for most products. This
entry is entirely about what is new: everything that happens to that decision from the
moment after the click. Nothing below repeats the verb/scope material already recorded
there except where needed to set up what happens next.

**Index summary (moved from INDEX.md on 2026-09-05, ADR 0154's one-line-per-entry rule; text unchanged):** Four converging axes: storage medium, scope, resurfacing trigger, and whether the dismissed set is itself a visitable, auditable list. Checked 2026-09-04

---

## Method note on this pass

This session's outbound proxy blocked direct fetch of most vendor domains tried
(support.microsoft.com, support.google.com, docs.github.com, learn.microsoft.com). Where
a direct `curl` succeeded it is marked `[direct fetch]`; where it did not, and the finding
is reconstructed from search-result/aggregator text, it is marked `[search-aggregated]`
per line, per the brief's requirement. Findings from GitHub's own public documentation
repo (raw markdown, fetched directly from raw.githubusercontent.com, which was not
blocked) count as first-party/vendor and are marked `[direct fetch, vendor source]`.

---

## Finding 1 — GitHub Code Scanning (CodeQL and third-party SARIF): dismissal is a
first-class, permanent, auditable state with a required reason, and it can reopen itself

Sources, all fetched directly 2026-09-04 from GitHub's own public docs repo
(`raw.githubusercontent.com/github/docs/main/…`, mirroring docs.github.com, which the
proxy blocks by domain) and GitHub's own OpenAPI description repo
(`raw.githubusercontent.com/github/rest-api-description/main/…`): the *Resolving code
scanning alerts* how-to, its `close-alert-examples`/`choose-alert-dismissal-reason`
reusable snippets, and the `code-scanning-alert`, `dependabot-alert` and
`secret-scanning-alert` schemas in `api.github.com.json`. `[direct fetch, vendor
source]` throughout this finding.

**The dismissal is not an ephemeral UI state — it is a stored, timestamped, attributed
record with its own state machine, and GitHub runs THREE different alert families
(code scanning, Dependabot, secret scanning), each with its own dismissal vocabulary
and its own extra life-after-dismissal behaviour:**

- **Code scanning (CodeQL / third-party SARIF).** Dismissal reason is a closed enum,
  transcribed verbatim from the schema: `"false positive"`, `"won't fix"`,
  `"used in tests"`, `"mitigated"`. The docs' own words: *"It's important to choose the
  appropriate reason from the drop-down menu as this may affect whether a query
  continues to be included in future analysis."* — i.e. the dismissal reason is not
  cosmetic, it can change what the scanner itself does going forward, not just how the
  row displays. A dismissal can carry a free-text comment, and *"The dismissal comment
  is added to the alert timeline and can be used as justification during auditing and
  reporting."* Effects the docs enumerate explicitly, quoted: *"It's dismissed in all
  branches."* / *"The alert is removed from the number of current alerts for your
  project."* / *"The alert is moved to the 'Closed' list in the summary of alerts, from
  where you can reopen it, if required."* / *"The reason why you closed the alert is
  recorded."* / *"Next time [code scanning] runs, the same code won't generate an
  alert."* **Reopening is a named, first-class action** ("Re-opening dismissed alerts"
  is its own doc section), and it is not only human-initiated: the webhook schema
  defines `reopened` and `reopened_by_user` as two SEPARATE webhook payload shapes
  (alongside `appeared_in_branch`, `closed_by_user`, `created`, `fixed`) — the API
  distinguishes "this alert came back on its own" from "a person explicitly reopened
  it," not one generic status flip. `[search-aggregated]` (not independently re-confirmed
  by direct fetch this pass, but consistent with the schema above): a WebSearch summary
  of GitHub's SARIF-upload docs states that an alert dismissed with the system comment
  "Suppressed via SARIF" is automatically re-opened once a later scan's SARIF file no
  longer marks that same result as suppressed — i.e. for that one specific dismissal
  path, the dismissal is only as durable as the external condition (the SARIF
  suppression annotation) that produced it, not a standing human decision. And bulk
  dismissal is real: *"If a project has multiple alerts
  that you want to dismiss for the same reason, you can bulk dismiss them from the
  summary of alerts"* — typically after filtering (e.g. by CWE tag).

- **Dependabot alerts (dependency vulnerabilities) — a completely different reason
  vocabulary and an AUTO-DISMISS state that code-scanning does not have.** The
  dismissal-reason enum, transcribed verbatim from the schema: `"fix_started"`,
  `"inaccurate"`, `"no_bandwidth"`, `"not_used"`, `"tolerable_risk"` — five reasons
  shaped around a *maintainer's* triage decision (bandwidth, risk tolerance, whether the
  vulnerable code path is even reachable) rather than code-scanning's shape (is the
  finding itself correct). The alert's `state` enum is itself four-valued, transcribed
  verbatim: `"auto_dismissed"`, `"dismissed"`, `"fixed"`, `"open"` — **auto-dismissal is
  a first-class state distinct from a human dismissing it**, with its own
  `auto_dismissed_at` timestamp field (schema description, quoted: *"The time that the
  alert was auto-dismissed…"*) alongside the ordinary `dismissed_at`/`dismissed_by`
  pair for a human decision. (The exact auto-dismiss trigger — e.g. the vulnerable
  dependency being removed from the manifest — was not confirmed in the schema text
  itself and is flagged as an honest gap, not asserted.)

- **Secret scanning alerts — a third vocabulary again, plus a live fact that keeps
  being rechecked AFTER the human decision.** The `resolution` enum, transcribed
  verbatim: `"false_positive"`, `"wont_fix"`, `"revoked"`, `"used_in_tests"` — note
  `"revoked"` has no equivalent in either other family, because a leaked secret can be
  actively invalidated as the resolving action, not merely judged/ignored. And
  independent of the human's resolution, the object carries its own `validity` field,
  schema description quoted verbatim: *"The token status as of the latest validity
  check"*, enum `"active"`, `"inactive"`, `"unknown"` — **GitHub keeps re-checking
  whether the leaked credential still works even after the alert is resolved**, so a
  secret marked "used in tests" and closed can still be shown as `validity: active`,
  i.e. the checked-fact and the human's disposition of it are two separate, independently
  updated fields on the same record, not one collapsed status.

**Why this is the strongest single finding of the pass:** three sibling features inside
one vendor, shipped by the same company, converged on the SAME shape — dismissal as a
stored record (who/when/why/optional comment) with a defined reopen path — while
diverging completely on WHAT the reasons are and what extra thing keeps happening
afterward (future-analysis suppression for code scanning, an auto-dismiss state for
dependencies, a continuously rechecked validity fact for secrets). That divergence is
itself the finding: the right post-dismissal behaviour is a property of what kind of
finding it is, not a generic "ignore list" feature that one mechanism can serve for
every finding type.

---

## Finding 2 — SonarQube: a resolved finding is provisional, not final; the scanner itself
checks its own work on every subsequent run and can overturn a human's dismissal

Sources: search-result text quoting SonarQube Server's own docs (docs.sonarsource.com,
*Issues* pages across versions 8.9–10.4 and the newer *Managing issues* page) and its own
community forum (community.sonarsource.com), 2026-09-04. `[search-aggregated]` — the
proxy blocks docs.sonarsource.com and community.sonarsource.com to both direct `curl`
and `WebFetch` in this session; the quotes below survived as literal vendor text inside
the aggregated search summaries, not paraphrase invented for this entry.

- **Five states, and two of the five are things SonarQube does to itself, not things a
  person clicks.** Transcribed from the aggregated summary of SonarQube's own docs:
  *"Open (set by SonarQube on new issues), Confirmed (set manually to indicate that the
  issue is valid), Resolved (set manually to indicate that the next analysis should
  Close the issue), Reopened (set automatically by SonarQube when a Resolved issue
  hasn't actually been corrected), and Closed (set automatically by SonarQube for
  automatically created issues)."* Read as a life-after-dismissal question rather than a
  workflow diagram: **marking an issue "Won't Fix" or "False Positive" does not remove
  it from the scanner's attention — the NEXT scan re-evaluates the same code, and if the
  code is unchanged, SonarQube's own behaviour (per the aggregated community-forum
  discussion) is that *"the issue could be reopened in subsequent scans"* even though a
  human already dismissed it.** This is a fundamentally different resurfacing trigger
  than GitHub's: GitHub's code-scanning promise is "the same code won't generate an
  alert again" once dismissed (Finding 1); SonarQube's own community explicitly
  discusses the opposite complaint — a dismissed issue coming back — as a known,
  recurring behaviour people ask about, not a bug being denied.
- **The resolution vocabulary itself is a seven-item action set, not a two-way
  accept/dismiss.** Transcribed from the aggregated summary: *"Comment, Assign, Confirm,
  Change Severity, Resolve, Won't Fix, and False Positive"* — "Confirm" (mark as a real,
  valid problem, without fixing or dismissing it) is a THIRD disposition alongside
  fix/dismiss that neither GitHub nor the fix-from-a-findings-list corpus entry's nine
  shapes named: a way to record "yes, this is real" as a standing fact distinct from
  either applying a fix or setting it aside.
- **A named, documented cross-branch failure mode exists and is tracked as an open
  issue**, not merely a community rumor: a GitHub issue against the
  `mc1arke/sonarqube-community-branch-plugin` project, titled *"Justification Issues
  ['False Positive' or 'Won't fix'] aren't synchronized between branches"* (issue #485),
  and a separate community-forum thread describes the underlying SonarQube-native
  version of the same defect: marking an issue Won't-Fix/False-Positive on a feature
  branch, then merging that branch to `master` and re-scanning, causes the issue to
  **reappear as open** on master — the dismissal decision did not travel with the code
  it was attached to. This is a genuinely different failure class from anything in
  Finding 1: not "the tool decided to reopen it on purpose" but "the dismissal record
  itself failed to propagate across a branch merge."
- **Net for a studio's design:** SonarQube is the strongest real counter-example to an
  assumption a "set aside" feature might quietly make — that a dismissal, once recorded,
  is stable until a human reverses it. In SonarQube's own shipped behaviour, "stable
  until reversed" is not the guarantee; "stable until the scanner disagrees, or a branch
  merge loses the record" is closer to what actually ships.

---

## Finding 3 — Snyk: an ignore is not a permanent decision by default, it is a lease with
an expiry date, and the resurfacing condition can be an EXTERNAL fact (a fix shipping),
not anything the writer/developer did

Sources: search-result text quoting Snyk's own docs (docs.snyk.io — *Ignore issues*, the
CLI's `snyk ignore` command reference, and *The .snyk file*), 2026-09-04.
`[search-aggregated]` — docs.snyk.io is blocked to both direct `curl` and `WebFetch` in
this session; quotes below are vendor text surfaced verbatim in the aggregated search
results.

- **Three named ignore reasons, transcribed as Snyk's own internal identifiers**:
  `not-vulnerable`, `wont-fix`, `temporary-ignore` — a three-way split that maps onto
  GitHub code scanning's "false positive"/"won't fix" pairing plus one GitHub does not
  have: a reason whose whole point is admitting the finding is real but not yet worth
  acting on.
- **The defining mechanic: every ignore in Snyk is time-boxed, with a default, not
  opt-in.** Quoted: *"An issue is ignored until either of these conditions occurs: the
  ignore period expires, or the vulnerability becomes fixable."* The CLI's own `--expiry`
  flag documentation states the format (`YYYY-MM-DD`, RFC 2822 or ISO 8601 also
  accepted) and that it **"default[s] to 30 days"** — i.e. Snyk's designed default
  behaviour is that a dismissal is temporary UNLESS a person deliberately overrides the
  expiry, which is close to the inverse default of most proofing tools (Word/Docs/
  Grammarly's "Ignore" is permanent-until-reversed by default, per the corpus's existing
  `fix-from-a-findings-list.md`).
- **The resurfacing condition can be a fact about the WORLD, not about the code or the
  clock.** The "Ignore temporarily" dialog's *"Until fix is available"* checkbox — *"is
  checked by default if no fix is available for the issue"* — ties the ignore's expiry
  to an external event: *"The vulnerability resurfaces as soon as Snyk has a fix for
  it."* This is a third resurfacing-trigger family, distinct from both GitHub's (re-scan
  the same code) and SonarQube's (re-scan finds the code unchanged): **the finding
  reopens itself the moment the outside world changes, independent of whether the
  writer/developer touched anything.**
- **The record is a committed, version-controlled file, not a database row behind an
  API — a structurally different storage choice from every other product in this
  entry.** Per Snyk's own `.snyk` file docs, ignore rules live in a YAML file
  (`reason` and `expires` fields, the latter in `YYYY-MM-DDThh:mm:ss.fffZ` format)
  checked into the repository alongside the code. This means a Snyk ignore decision
  is: visible in `git blame`/history like any other line of code, reviewable in a pull
  request diff the same way a code change is, and travels with a branch/fork
  automatically — the opposite of SonarQube's cross-branch-desync failure mode in
  Finding 2, achieved by choosing a fundamentally different storage medium (a
  version-controlled text file) rather than a server-side database keyed to a branch.

---

## Finding 4 — ESLint: the dismissal directive is inline text living in the source file
itself, and the tool can be told to treat an EXCESS dismissal (one that no longer
suppresses anything) as its own kind of error

Source: ESLint's own documentation source, fetched directly 2026-09-04 from
`raw.githubusercontent.com/eslint/eslint/main/docs/src/use/configure/rules.md`
(eslint.org's docs site is built from this file; eslint.org itself is blocked by the
proxy, this is the underlying vendor markdown, not a mirror or aggregator).
`[direct fetch, vendor source]`

- **The dismissal IS the code.** `/* eslint-disable rule-name */`, `// eslint-disable-line`,
  `// eslint-disable-next-line` are comments committed directly into the source file at
  the exact location of the finding — there is no separate list, database, or sidecar
  file (contrast Snyk's `.snyk` file, Finding 3, and GitHub's server-side alert record,
  Finding 1). The dismissal's storage medium is identical to the code it dismisses a
  finding about, which is a fourth distinct storage strategy in this survey (server-side
  attributed record / version-controlled sidecar file / inline source comment).
- **A documented convention for RECORDING WHY, built into the comment syntax itself**:
  ESLint's own words, quoted: *"Configuration comments can include descriptions to
  explain why the comment is necessary. The description must occur after the
  configuration and is separated from the configuration by two or more consecutive `-`
  characters"* — e.g. `/* eslint eqeqeq: "off" -- Here's a description about why this
  configuration is necessary. */`. This is the same "optional comment to justify the
  dismissal" idea as GitHub's `dismissed_comment` (Finding 1) and Snyk's `reason` field
  (Finding 3), but stored as plain prose sitting next to the code rather than in any
  vendor's database.
- **The load-bearing finding for this entry: ESLint can detect when a dismissal has gone
  STALE — meaning it no longer suppresses anything at all — and report that as an error
  in its own right, closing the loop the other tools in this survey leave open.**
  Quoted directly from the vendor doc: *"To report unused `eslint-disable` comments
  (those that disable rules which would not report on the disabled line), use the
  `reportUnusedDisableDirectives` setting."* Concretely: the code changes, the rule
  violation the disable comment was suppressing no longer exists at that line, but the
  disable comment itself is still sitting there, silently suppressing nothing — and
  `reportUnusedDisableDirectives` (CLI: `--report-unused-disable-directives`,
  `--report-unused-disable-directives-severity`) turns that exact situation into a
  reportable problem. This is genuinely different from every "reopen" mechanism in
  Findings 1–3, which all detect "the underlying problem is STILL there despite the
  dismissal." ESLint's mechanism detects the opposite failure mode: **the dismissal has
  outlived its own justification and is now dead weight**, and a companion setting,
  `reportUnusedInlineConfigs`, generalizes the same idea to any inline config comment
  that "doesn't change anything from what was already configured," not only disables.
- **This is not a hypothetical for this studio: it is the exact mechanism this
  repository's own CLAUDE.md already leans on.** The Working Rules section states a
  `patterns.test.ts`/a11y linting regime where *"a deliberate site takes a per-site
  `eslint-disable-next-line` with its reason, never a rule turned off in the config, and
  a stale directive is an error"* — that is `reportUnusedDisableDirectives` (or its
  functional equivalent) already in production use in this exact codebase. Worth
  recording explicitly: the studio has independently arrived at the same convention a
  major open-source linter ships and documents, which is corroborating evidence the
  convention is sound, not merely evidence to re-derive.

---

## Finding 5 — Word's "Ignore" vs. "Add to Dictionary": two different SCOPES living at two
different STORAGE LAYERS, and the vendor's own support forum shows the scope boundary is
not reliably honored in practice

Sources: search-aggregated text drawn from Microsoft's own Q&A/support forum
(learn.microsoft.com/answers, multiple threads) and independent how-to sites
(word.tips.net, wordribbon.tips.net) describing the same shipped mechanics, 2026-09-04.
`[search-aggregated]` — support.microsoft.com and learn.microsoft.com are blocked to
direct fetch in this session (same limit already recorded in the corpus's
`arabic-invocable-operations.md`).

- **Two different lifetimes for what looks like one gesture.** "Ignore All" is described
  (aggregated, consistent across sources) as scoped to **the open document, for the
  current session** — closing and reopening the document is reported to reset it. "Add
  to Dictionary" instead writes the word into a **custom dictionary**, described as *"a
  plain-text file that contains words, one per line"* stored outside the document,
  shared across every document the user opens — i.e. the SAME underlying finding
  (a word the spell-checker doesn't recognize) has two structurally different dismissal
  paths on offer at once, one document-and-session-scoped, one user-and-forever-scoped,
  and the writer picks which lifetime they want at the moment of dismissal rather than
  the tool picking for them.
- **The vendor's own support forum is, itself, a source worth citing for a negative
  finding: real users report the documented scope boundary does not reliably hold.**
  Thread titles transcribed directly: *"Effect of proofing option 'Ignore all' in Word
  should be document specific and persistent between sessions"* (a user's bug report
  asking for behaviour Word does not, per Microsoft's own design, provide) and *"Ignore
  Setting on Misspelled Words not Persistent"* (a tips.net article name describing the
  same complaint from the other direction). **This is a useful caution independent of
  which vendor is "right":** even a mature, thirty-year-old feature in the most-used
  word processor in the world has a persistence boundary ambiguous enough, in practice,
  that end users regularly cannot predict whether their "ignore" survived closing the
  file — a concrete argument for a studio's own dismiss feature to make its scope and
  lifetime an explicit, visible fact to the writer (e.g. named in the UI: "for this
  document" vs. "everywhere"), not an implicit behaviour the writer has to learn by
  trial and error.

---

## Finding 6 — Google Docs' personal dictionary: explicitly, and only, the
account-wide/forever tier — no document-scoped "ignore" tier is offered at all

Source: Google's own help pages, *Check your spelling & grammar in Google Docs* and the
personal-dictionary management flow (support.google.com/docs), 2026-09-04.
`[search-aggregated]` — support.google.com blocked to direct fetch, consistent with the
corpus's prior note on this same domain.

- Google Docs' own documented path for "leave this word alone" is **Tools > Spelling and
  grammar > Personal dictionary**, or right-click a flagged word and **"Add to personal
  dictionary."** There is no separate, weaker, session/document-scoped "Ignore" tier
  named in Google's own management flow the way Word offers both "Ignore All" (session)
  and "Add to Dictionary" (forever) side by side (Finding 5) — Docs' equivalent to
  "Ignore" (confirmed already in the corpus, `fix-from-a-findings-list.md`) exists as a
  card-level dismiss button, but the STANDING, reusable dismissal mechanism Google
  documents and lets a user manage as a list is the personal dictionary, full stop, one
  tier only.
- **It is reversible and independently listable**, unlike a plain "Ignore" click: *"If
  you need to remove a word you've added to your personal dictionary… find the word you
  want to remove, and click 'Delete' to the right of it"* — the personal dictionary is
  its own visitable, editable list, not merely an invisible internal exclusion set. This
  is the same shape as GitHub's "Closed" alert list (Finding 1) and Snyk's `.snyk` file
  (Finding 3): a durable dismissal is not worth much to a user unless it is also a
  place they can go back and audit or undo.

---

## Finding 7 — Grammarly: a rule-level "turn off" is scoped to the WRITER'S ACCOUNT and
propagates across every Grammarly surface at once, a wider scope tier than anything else
in this survey; and Grammarly's own user base is on record complaining that per-instance
dismissals do not reliably survive a reload

Sources: Grammarly's own support article, *How to deactivate certain suggestions in the
Grammarly Editor* (support.grammarly.com/hc/en-us/articles/360045784631), for the vendor
position; a public GitHub issue against the (unofficial, third-party) `znck/grammarly`
VS Code extension and its linked discussion, for the user-experienced negative finding.
Both 2026-09-04. `[search-aggregated]`.

- **Vendor's own two-tier language, quoted**: *"When you see a suggestion that's
  unhelpful, click Dismiss to ignore it. If it's a suggestion that can be turned off,
  click More Actions > Turn off suggestions like this."* — the same
  this-instance/this-category fork already on record in the corpus
  (`fix-from-a-findings-list.md`, Word's "Ignore once"/"Stop checking for this"), but
  Grammarly's own docs add a scope no other product in either pass states this plainly:
  *"if you deactivate a certain type of suggestion in the Grammarly Editor, it will also
  be deactivated in other Grammarly product offerings."* **A category-level dismissal is
  account-scoped and cross-surface** — turn off passive-voice suggestions in the web
  editor and, per the vendor's own words, the same rule is off in the browser extension,
  the desktop app, and the Word add-in too. This is a fourth, wider scope tier than any
  named so far: instance (this one occurrence) → document (Word's "Ignore All") →
  account-and-one-app (Google's personal dictionary) → **account-and-every-surface-the-
  vendor-ships** (Grammarly's "Turn off suggestions like this").
- **Caveat, transcribed as the vendor's own limitation, not a gap in this research**:
  *"This feature is available for a limited number of suggestions"* (e.g. the Oxford
  comma, passive voice) — most finding types in Grammarly have no category-level
  off-switch at all, only the per-instance Dismiss.
- **A genuine, repeatedly reported negative finding, worth keeping distinct from the
  vendor's stated design**: a GitHub issue on the third-party `znck/grammarly` VS Code
  integration (*"Manage warning/error dismissals"*, issue #262) and its linked
  discussion describe Grammarly's dismissed-suggestion state as unreliable in practice —
  paraphrased from the aggregated summary: dismissing a suggestion and reopening the
  document later can show the *same* suggestion again, and on the VS Code integration
  specifically, *"all dismissals will be reset upon restarting the language server."*
  **Caveat on the caveat**: the VS Code integration is an unofficial third-party
  extension, not Grammarly's own product, so this specific failure is not directly
  attributable to Grammarly's own web/desktop apps — but the underlying user complaint
  ("I dismissed this, why is it back") recurs across threads discussing Grammarly's own
  first-party surfaces too, per the aggregated summary, so it is kept here as a real,
  if imperfectly sourced, signal that "does a dismissal survive a reload" is a place
  real proofing tools visibly fail users, not a solved problem.

---

## Synthesis — the axes real products actually vary on

Nothing surveyed here treats "dismissed" as one flat, permanent, silent state. Laid over
each other, the seven findings above resolve into four largely independent axes any
real dismissal design seems to pick a position on:

1. **Storage medium**, which determines everything else about visibility and
   portability: a server-side attributed record (GitHub, Findings 1); a
   version-controlled sidecar file that travels with the code (Snyk's `.snyk`, Finding
   3); an inline comment living at the exact site of the finding (ESLint, Finding 4);
   or an implicit session/app state with no durable artifact at all (Word's "Ignore
   All" before "Add to Dictionary," Finding 5). The medium a vendor picks predicts its
   failure mode: SonarQube's server-side-per-branch record can desynchronize across a
   merge (Finding 2) in a way Snyk's git-committed file structurally cannot.
2. **Scope**, and it is consistently NOT binary. Every mature product surveyed offers at
   least two scopes and treats picking between them as the user's decision, not a fixed
   tool default: this-instance vs. this-category (Word's "Ignore once"/"Stop checking
   for this," Grammarly's "Dismiss"/"Turn off suggestions like this"), this-document vs.
   every-document (Word's "Ignore All" vs. "Add to Dictionary," Finding 5), and
   Grammarly alone names a fourth tier wider than "every document this user opens":
   every-surface-the-vendor-ships (Finding 7).
3. **The resurfacing trigger**, when a dismissal is not permanent, and this pass found
   at least four structurally different ones, none reducible to the others: a clock
   (Snyk's 30-day default expiry, Finding 3); an external fact changing (Snyk's
   "resurfaces as soon as a fix exists," Finding 3); the SAME check running again and
   still finding the SAME problem (SonarQube's re-flag-on-unchanged-code, Finding 2;
   GitHub's SARIF-suppression-condition-lapsing, Finding 1); and the dismissal itself
   going stale because the thing it was suppressing is now gone (ESLint's
   `reportUnusedDisableDirectives`, Finding 4) — this last one is the one this pass's
   corpus companion (`fix-from-a-findings-list.md`) did not surface at all, because it
   is invisible from the moment-of-dismissal question that entry answered.
4. **Whether the record, once made, is itself a visitable, auditable, reversible
   object** — a real list a person can open, not merely a suppressed row that vanished.
   Every product with a durable dismissal ships one: GitHub's "Closed" alert list with
   reopen (Finding 1), Snyk's `.snyk` file readable in any text editor or `git blame`
   (Finding 3), Google's personal dictionary with a visible Delete action per word
   (Finding 6). The one place this pass found NO such list — Word's session-scoped
   "Ignore All" — is also the one place the vendor's own support forum shows users
   confused about whether their dismissal held (Finding 5). That correlation, across a
   small sample, is suggestive rather than proven, but it points the same direction as
   every product that DID ship a visible list: making the dismissed set legible is what
   lets a person trust that a dismissal actually did what they thought it did.

**A fifth axis, present but not deeply verifiable this pass**: WHO can see and reverse a
dismissal when the work is collaborative. GitHub's `dismissed_by` field (Finding 1)
records the person; Figma's own help text — carried over from the corpus's
`fix-from-a-findings-list.md`, not re-verified here — already establishes that a
Figma bulk action "applies to everyone in the file, not just you." This pass did not
find, for any proofing/writing tool specifically, first-party documentation of whether
one collaborator's "Ignore" is visible to, or reversible by, another collaborator on a
shared document — flagged here as an honest, real gap rather than filled with a guess.

---

## Found along the way

Kept per the brief's instruction to preserve everything citable, not only what answers
the question directly.

- **SonarQube's "Confirmed" state** (Finding 2) — a third disposition, "yes this is a
  real problem," distinct from both "fixed" and "dismissed," that neither this entry's
  own findings nor the corpus's `fix-from-a-findings-list.md` nine shapes named. Worth
  keeping on file for any future design question about whether a studio's own findings
  list needs a middle state between "acted on" and "set aside."
- **Snyk's storage choice (a committed file) as an argument, independent of Snyk's own
  product, for why "where a dismissal lives" is itself a design decision with
  consequences** — a `.snyk`-style approach only works because Snyk's findings are
  already keyed to something stable and diffable (a dependency + a CVE id); a prose
  document's findings are keyed to positions in constantly-reflowing text, which is a
  real, unresolved analogy gap this pass surfaces but does not attempt to close.
- **GitHub's `code_scanning_alert` webhook event set** (`created`, `appeared_in_branch`,
  `fixed`, `closed_by_user`, `reopened`, `reopened_by_user`) is, in full, a small
  reference design for a finding's entire lifecycle as a sequence of named, distinct
  events rather than a single mutable status field — useful if this studio ever wants
  an audit trail (a "history" strip on a finding) rather than just a current state.
  `[direct fetch, vendor source]`, from the same `api.github.com.json` schema used in
  Finding 1.
- **Dependabot's five-reason vocabulary is shaped around organizational triage
  capacity** (`no_bandwidth`, `tolerable_risk`) in a way none of the writing-tool
  reasons are — a reminder that "why did you set this aside" answers are genre-specific
  and a studio inventing its own list should draw straight from what writers actually
  say ("not now," "not for this piece," "I disagree"), not import a security team's
  vocabulary wholesale.
- **The `reportUnusedInlineConfigs` sibling setting** (Finding 4, ESLint) generalizes
  "flag a dismissal that no longer does anything" beyond disables to ANY inline
  configuration comment — worth remembering as the more general form of the idea if a
  studio ever ships more than one kind of inline directive.
- **axe DevTools and InDesign Preflight, already on record in `fix-from-a-findings-list.md`
  as shipping NO apply-from-list affordance**, were re-checked briefly this pass for
  whether they at least offer a dismiss/ignore affordance with its own afterlife —
  not confirmed either way in the material available this pass; flagged as an open gap
  rather than asserted, since the corpus entry's own focus was the apply question, not
  the dismiss question.
