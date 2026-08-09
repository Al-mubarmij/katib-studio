# Test report — 2026-07-22

Black-box end-to-end test of the deployed Deewan web app, driven through Chromium
(Playwright 1.61.1) as a signed-in user on the Arabic build.

| | |
|---|---|
| **Target** | `http://100.91.137.50:5173` (SPA) · `http://100.91.137.50:8787` (API) |
| **Signed in as** | `monzir` (Owner — publish, two-key, curate, config, ops, owner) |
| **Build under test** | Vite dev server; local checkout at `de2acf5` used for source reading |
| **Coverage** | 76 URLs swept, 232 rendered link patterns resolved, intake journey driven end to end, both languages |
| **Verdict** | **The deployment is read-only. Two P0 defects block the intake journey; neither is visible from a page load.** |

---

## Summary

The app is in much better shape than the bug count suggests. Every page renders,
nothing throws, RTL is correct everywhere, and the honest-state discipline the README
claims is real and visible throughout. The Library object pages in particular are
excellent — evidence-backed, and candid about their own gaps.

But **no write reaches the server at this URL**, and **no file can be uploaded** even
where writes do work. Both failures are silent: the UI shows a spinner or a generic
error, never the truth. A reviewer clicking around would conclude the app works.

| # | Severity | Finding |
|---|---|---|
| 1 | **P0** | Every write action fails before it makes a request — insecure origin |
| 2 | **P0** | Upload never leaves the staging state — self-cancelling effect |
| 3 | P1 | `/episodes/<id>` has no route; 16 links across Today, Activity and Episodes lead nowhere |
| 4 | P1 | An unmatched top-level URL destroys the whole app shell |
| 5 | P1 | "Not Found" is an untranslated English literal in the Arabic build |
| 6 | P2 | `/intake/quarantine/held` on Today is a dead link |
| 7 | P2 | Unsupported files are never flagged in pre-flight, and are counted in the forecast |
| 8 | P2 | A stalled upload is an infinite spinner — no timeout, no error, no retry |
| 9 | P2 | Write failures render read-shaped copy ("couldn't load this") |
| 10 | P2 | Dashboard 24-hour metrics read 0 while the same page shows 24 runs going |
| 11 | P3 | Search says "type to begin", but typing alone does nothing |
| 12 | P3 | `wp2-intake` counts nested `<li>` — the assertion is wrong, not just failing |

---

## P0-1 — every write action fails before it makes a request

**The whole write door is dead at this URL.** Not degraded: dead.

`useAction.run()` is the single write door — `app/src/lib/useAction.ts:74` calls
`newNonce()`, and `newNonce()` is `crypto.randomUUID()` (`app/src/lib/api.ts:136-138`).
`crypto.randomUUID` is a **secure-context-only** API. The app is served over plain HTTP
on a LAN IP, which is not a secure context, so the call throws `TypeError` inside
`run()`'s `try`, is swallowed by the catch-all, and surfaces as generic copy. No fetch
is ever issued.

Measured directly on the target:

```json
{"origin":"http://100.91.137.50:5173","isSecureContext":false,
 "randomUUID":"undefined","subtle":"undefined",
 "throws":"TypeError: crypto.randomUUID is not a function"}
{"origin":"http://localhost:5173","isSecureContext":true,
 "randomUUID":"function","subtle":"object","throws":"no-throw"}
```

Observed end-to-end on the pairing bench — click «اقترن هنا» (`pair-here-awk-e016`):

| | Deployed (`100.91.137.50`, insecure) | Control (`localhost`, secure) |
|---|---|---|
| Network on click | **none** | `POST /api/actions/pairing-confirm` → 200 |
| Alerts before click | `[]` | `[]` |
| Alerts after click | `["تعذّر تحميل هذا. → أعد المحاولة."]` | `[]` |
| Queue count | 3 → 3 (unchanged) | 14 → 13 |

**Blast radius — all of it.** `newNonce()` has exactly one call site, in the one hook
every mutation funnels through. `useAction` is consumed by:

- `features/decisions/useCeremonyRunner.tsx` — every decision ceremony
- `routes/gates/GateBoardPage.tsx` — gate approvals, overrides, lock
- `routes/intake/PairingPage.tsx` — pair, re-pair, strike, mark-source-lost
- `routes/intake/QuarantinePage.tsx` — hand-assignment
- `routes/intake/UploadPage.tsx` — `batch-create`

13 `.run({` call sites. Every one of them fails identically at this URL.

**Why it went unnoticed:** every read works, so the app looks healthy. The E2E suite
runs against `127.0.0.1`, which *is* a secure context, so the suite cannot see this
class of failure at all.

**Fix options**, cheapest first:
1. Serve over HTTPS or through a trusted origin (the `Caddyfile` is already in the repo).
2. Make `newNonce()` degrade: fall back to `crypto.getRandomValues` (available in
   insecure contexts) or a `Math.random`-based UUIDv4 when `randomUUID` is absent.
   One function, no call-site changes.
3. At minimum, detect the insecure context at boot and say so, rather than letting
   every button fail with "couldn't load this".

Option 2 is worth doing regardless of 1 — it removes a whole class of environment
coupling from the write path.

---

## P0-2 — upload never leaves the staging state

**No file can be ingested through the web UI.** This one is *not* environment-specific;
it reproduces in a secure context and against a second, independent instance.

Staged three files (`.txt`, `.md`, `.exe`) on `/intake/upload`:

- Pre-flight panel appears, lists 3 rows, forecasts «≈3 ستحتاج تأكيدك».
- All three rows sit at «جارٍ التحميل…» **forever**.
- `start-ingest` stays disabled reading «بدء استلام 0 ملف».
- `POST /api/uploads/preflight` → 200. **`POST /api/uploads` is never called.**
- Zero console errors, zero uncaught exceptions.

A second drop while the first is parked changes nothing — a second preflight fires,
still no upload, button still reads 0.

**Reproduced on both instances**, ruling out the secure-context theory:

| | Deployed (insecure) | Control `localhost` (secure, `crypto.subtle` present) |
|---|---|---|
| `POST /api/uploads/preflight` | 200 | 200 |
| `POST /api/uploads` | never | never |
| Row states | all «جارٍ التحميل…» | all «جارٍ التحميل…» |
| `start-ingest` | disabled, "0 ملف" | disabled, "0 ملف" |

**Confirmed independently by the project's own acceptance test.** Running the repo's
`wp2-intake` suite against a live server:

```
✘ WP2-1 › ≥80% auto-file, and the remainder resolve with zero typed IDs — ar (2.6m)
    Error: expect(locator).toBeEnabled() failed
           - unexpected value "disabled"
    > 130 |     await expect(start).toBeEnabled({ timeout: 150_000 })
  3 failed, 13 passed (4.8m)
```

60 real DOCX files, 150 seconds — the button never enables. **This is a regression
against WP2's own stated acceptance criteria**, not a test-harness artifact.

### Root cause

`app/src/routes/intake/UploadPage.tsx:72-124`. The effect mutates the very store it
depends on, so it cancels itself before it can upload:

```js
useEffect(() => {
  const pending = files.filter((f) => f.state === 'hashing')
  if (pending.length === 0) return
  let cancelled = false
  void (async () => {
    for (const file of pending) {
      const sha256 = await hashFile(file.file)
      if (cancelled) return
      updateStagedFile(file.key, { sha256, state: 'ready' })  // ← emits → re-render
    }
    if (cancelled) return
    const ready = files.filter((f) => f.state === 'hashing')  // ← stale + wrong state
    const verdicts = await runPreflight(ready).catch(() => new Map())
    if (cancelled) return                                      // ← ALWAYS TRUE BY HERE
    for (const [key, verdict] of verdicts) updateStagedFile(key, { verdict })
    for (const file of ready) { …  await uploadOne(file, …) }  // ← never reached
  })()
  return () => { cancelled = true }
}, [files, describeError])
```

`updateStagedFile` replaces the module-level array and calls `emit()`;
`useSyncExternalStore` hands back a new reference; `files` changes; the effect's
cleanup runs and sets `cancelled = true` on the in-flight pass. By the time
`runPreflight` resolves, the guard after it always returns.

The evidence pins the abort to that exact line. `runPreflight` **is** reached
(preflight 200 observed), but the verdict-writing loop immediately after it is **not** —
the API returns `verdict: "unsupported"` for the `.exe`, yet no verdict chip ever
renders. Everything after that point, including `uploadOne`, is dead code in practice.

The re-entrant pass can't recover either: it only picks up files still in `'hashing'`,
and by then every file is parked in `'ready'`.

There is a second, independent defect in the same function: `const ready =
files.filter((f) => f.state === 'hashing')` reads a stale closure *and* filters for the
wrong state — it is named `ready` but selects `hashing`. Fixing the race without also
fixing this line will upload the wrong set.

**Suggested fix:** stop depending on the mutable array. Drive the pass off a ref or a
queue that the effect does not subscribe to, or gate re-entry with an `inFlight` ref so
`updateStagedFile` can't cancel the pass that is calling it. Then correct the `ready`
filter to select `'ready'` from the current store.

---

## P1-3 — `/episodes/<id>` has no route

The single most-linked object in the product has no detail page.

`app/src/routes/router.tsx` defines `/episodes` (:162), `/episodes/board` (:168) and
`/episodes/$ep/gates` (:400). There is no `/episodes/$ep`.

The API emits it anyway — `api/deewan_api/refs.py:139` maps `"episode" →
"/episodes/{id}"` — and ~10 in-app call sites hand-build the same href, including the
Episodes table's own row links (`EpisodesPage.tsx:130,264`), Today
(`TodayPage.tsx:249,275`), the Floor, Claim and Registry pages, the pairing bench and
`ActivityList.tsx:70`.

Crawling every rendered link across 41 real routes: **16 distinct `/episodes/<id>`
links, sourced from `/today`, `/activity` and `/episodes`.** All dead.

Clicking a row on the Episodes list:

```json
{"url":"/episodes/awk-e016","hasMain":true,"hasNav":true,
 "bodyText":"… الحلقات … يتحدّث تلقائيًا\n\nNot F…"}
```

The shell survives, the content region is replaced by the bare string `Not Found`.
Browser Back does recover. `GateBoard.tsx:187` additionally links to
`/episodes/${ep}/draft`, which is also unrouted.

---

## P1-4 — an unmatched top-level URL destroys the shell

Two different not-found behaviours, neither of them a designed state:

| URL shape | `#main` | Links | Renders |
|---|---|---|---|
| `/episodes/awk-e005` (deep, under a real parent) | present | 19 | shell + bare `Not Found` in content |
| `/this-route-does-not-exist` (top level) | **absent** | **0** | bare `<p>Not Found</p>`, nothing else |

No `notFoundComponent` or `defaultNotFoundComponent` is configured on the router or the
root route. TanStack Router falls through to its built-in `DefaultGlobalNotFound`, and
for a top-level miss it attributes the not-found to the `shell` route — so `AppLayout`
never renders. **The user loses the nav, the header and every way back except the
browser's Back button.**

Given the project's own honest-state doctrine, this should be a real state: a
`notFoundComponent` on the root that keeps the shell and explains, in both languages,
what wasn't found and where to go.

---

## P1-5 — "Not Found" is untranslated English in the Arabic build

The string above comes from TanStack Router's built-in default, not from the spec-13
tables. On the Arabic build it renders as Latin `Not Found` inside RTL chrome.

This violates the third of the four laws the README says are enforced mechanically
("Strings live in tables — no user-facing literal in a component"). The gate doesn't
catch it because the literal lives in `node_modules`, not in `app/src`. Fixing P1-4
with a translated `notFoundComponent` fixes this too.

---

## P2 findings

**6 · `/intake/quarantine/held` is a dead link on Today.** `QuarantinePage.tsx:38`
keeps `held` in React state (`useState('held')`), not in the URL — there is no child
route. Today links to it anyway. Same bare-`Not Found`-inside-the-shell result as P1-3.
It was one of only two dead link patterns among 232 crawled, so the link inventory is
otherwise clean.

**7 · Unsupported files are never flagged, and inflate the forecast.** The API
correctly answers `verdict: "unsupported"` for `bad.exe`:

```json
{"filename":"bad.exe","extension":".exe","verdict":"unsupported","duplicate_of":null}
```

The UI never shows it, because the verdict-writing loop is downstream of the P0-2
abort. Worse, the pre-flight banner counted the `.exe` in «من هذه الملفات، ≈3 ستحتاج
تأكيدك» — an unsupported file will never reach the bench, so the forecast is wrong by
construction. Both resolve with P0-2, but the forecast should exclude unsupported
files explicitly rather than by accident.

**8 · A stalled upload is an infinite spinner.** `'hashing'` and `'ready'` both render
`t('states.loading')` (`UploadPage.tsx:242-243`), so the UI can't distinguish "hashing"
from "waiting to upload" — and in the stalled state shows a spinner forever with no
timeout, no error and no retry. For a codebase this deliberate about honest states,
the upload row is the one place a permanent lie is possible.

**9 · Write failures render read-shaped copy.** The pairing failure surfaced
«تعذّر تحميل هذا. → أعد المحاولة.» — `errors.generic`, "couldn't **load** this". The
user pressed a button to *write*. `useAction`'s catch-all should use write-shaped copy
naming what didn't happen.

**10 · The dashboard's 24-hour numbers are zero while the same page shows work in
flight.** Today renders `runs-24h: 0` and `failures 24h: 0` in the pulse tiles, directly
below a panel reading «قيد التشغيل الآن: 24 يعمل / 12 في الطابور». The API agrees with
itself — `tiles.runs_24h.value: 0` but `runs_summary: {running: 24, failed: 24}` — and
the sparkline's last two buckets are `0`. The UI is faithfully rendering stored
metrics, as designed; the **fixture corpus has aged out of its own 24-hour window**.
The consequence is that spec 01 §9.3's observability question ("what ran / failed /
cost in the last 24h") is unanswerable on this deployment, and the dashboard reads as
self-contradictory. Regenerate the corpus relative to now, or make the window relative
to the corpus's own clock.

**11 · Search: "type to begin" is not true.** `/search` invites «اكتب لتبدأ», but
typing fires nothing. `Enter` (or the submit button) does, correctly:
`GET /api/search?q=…` → 200, 7 results with working deep links. Either debounce the
input or change the copy to name the key.

**12 · `wp2-intake` has a wrong assertion, not just a failing one.** The suite's
`getByTestId('unmatched-list').locator('li')` counts **every descendant** `<li>`,
including the nested evidence bullets inside each card — 8 deep vs 3 actual cards on
the deployed instance. `toHaveCount(before - 1)` therefore compares meaningless
numbers, and the two WP2-2 failures are partly this. Should be `> li` or a
`data-testid` on the card. Worth fixing so the suite fails only for real reasons.

---

## What is working — verified, not assumed

Swept 76 URLs (51 real routes, 26 placeholders) on the Arabic build:

- **Zero uncaught exceptions.** No `pageerror` on any route.
- **Zero 4xx/5xx** on any page load. The only `requestfailed` entries are
  `net::ERR_ABORTED` on `/api/events`, which is the SSE stream being torn down on
  navigation — expected, not a defect.
- **RTL is correct everywhere.** `dir="rtl"`, `lang="ar"`, computed `direction: rtl` on
  both `body` and `#main`, on every route. **No horizontal overflow on any page**
  (`scrollWidth ≤ clientWidth` throughout) — the logical-properties discipline is
  holding.
- **No raw ICU leakage** (`{count, plural, …}`) and no untranslated i18n keys in
  content on any route.
- **26 placeholder routes** all render the honest not-built-yet copy with the correct
  phase name — no fakes, no blank screens.
- **Language switching works.** `/settings/appearance` flips `dir` rtl→ltr, `lang`
  ar→en, and re-renders content in English.
- **API surface is healthy.** All 15 probed endpoints 200; problem responses are
  RFC-7807 with genuine bilingual `detail_ar`/`detail_en` triplets, including a correct
  422 with field-level errors.
- **Library object pages are the strongest surface in the app.** The claim page carries
  evidence with stances (`يذكر فقط`, `يناقض`), re-verification cycles and volatility.
  The entity page declares a genuine contradiction between two episodes and refuses to
  adjudicate it. It also states its own limits plainly — «العدد مخزَّن، لكن لا جدول
  يربط الادّعاءات بالكيانات — فلا قائمة تُفتح منه» — which is exactly the honesty the
  spec asks for.
- **The gate board explains refusal.** With the lock unavailable it names what is
  outstanding: «بقي 0 من البنود الصارمة و4 من التنبيهات دون بتّ».
- **Quarantine explains each held file** with a reason and an age.
- **Degraded-provider banner renders** with its consequence sentence on every page.

---

## Method and side effects

- Route sweep, intake journey, link crawl and pairing tests: Playwright/Chromium
  against the deployed `100.91.137.50` instance.
- `localhost:5173` was used **only as a secure-context control**. It is a *different
  host* from the target (a separate checkout under `/root/deewan-web`), so data counts
  are not comparable between the two — only behavioural presence/absence is.
- **Writes performed:** none landed on the deployed instance — every attempted write
  failed client-side per P0-1, so the deployed corpus is unmodified. The
  `wp2-intake` suite and the control pairing click ran against the *local* instance and
  did mutate its fixture data (one `pairing-confirm`, plus whatever the 13 passing tests
  wrote).
- Screenshots from the run are in `/tmp/dw-shots/` (not committed).

## Recommended order of work

1. **P0-1** — make `newNonce()` degrade gracefully *and* serve over HTTPS. Until this
   lands, nothing at this URL can be written and no amount of UI testing is meaningful.
2. **P0-2** — de-couple the upload effect from the store it mutates. Add a regression
   test that asserts `POST /api/uploads` is actually issued, since the current suite
   only checks that a button becomes enabled.
3. **P1-4/P1-5 together** — a translated `notFoundComponent` on the root route that
   keeps the shell.
4. **P1-3** — build `/episodes/$ep`, or stop emitting the href from `refs.py` and the
   ten call sites. A ref whose `href` names a nonexistent route should fail a gate;
   `AppLink` casts `href as RouterTo` with no validation, so nothing catches this today.
