# M0 — Real start · Evidence

Date: 2026-07-25. Slice per docs/reconstruction-plan/07 §M0; owner rulings per HANDOFF.

## What was built

1. **`POST /api/bootstrap`** (`api/deewan_api/routers/bootstrap.py` +
   `api/deewan_api/busclient/bootstrap.py`): valid only on an empty store (file
   absent, or present with no active account). Creates the catalog schema from
   the shared contract DDL (`read_models/schema.py`), the owner account (all
   seven symbolic authorities), and the initial `show_profile` manifest
   (`profile.id`, `profile.name`, `profile.id_prefix`, `profile.language`).
   Journals `instance.bootstrapped` (new type in `contracts/event-map.json`).
   Idempotent by nonce; emptiness re-checked inside the overlay's
   `BEGIN IMMEDIATE`, so concurrent bootstraps serialize; the catalog file
   arrives by temp-file + `os.replace` (atomic; an interrupted build leaves no
   half-store). 409 `already-bootstrapped` forever after.
2. **First-run wizard** (`app/src/routes/SetupPage.tsx`, route `/setup` moved
   OUTSIDE the authenticated shell): welcome → your account → your show →
   done → auto sign-in → Today. English chrome (O1). The login page's
   first-run branch now routes here (`begin-setup` button) — the
   `npm run fixtures` instruction is gone.
3. **Fixture paths removed from the product**:
   - Product store default moved `fixtures/out/` → **`var/data/`**
     (`paths.py`, `contracts/read-models.json` storePath/journalPath,
     `.gitignore` var/). The generator still writes `fixtures/out/`, which
     only the test suites read (pytest conftest env; Playwright pins
     `DEEWAN_STORE=…fixtures/out…` explicitly in `playwright.config.ts`).
   - `evt-fixture-*` synthetic SSE heartbeat deleted (`notify/sse.py`);
     `DEEWAN_FIXTURE_MODE` gone.
   - Retired the WP1 setup checklist page and its in-shell doors
     (Today orientation link, Help card).
   - `/api/health` + `/api/today` on a bootstrapped store return real empties
     (verified: `providers: []`, `system_state: healthy`, empty queue/attention,
     null costs) — no invented status. Full real health aggregation remains M8.
4. **String-parity gate relaxed for NEW keys** (`tools/lint-strings.mjs`):
   hand-authored en-only keys allowed (ar→en direction stays strict; generated
   bundles stay strict both ways). At runtime the ar bundle backfills missing
   keys from en (`lib/i18n.ts`) so new English chrome renders as English, never
   as raw keys. Existing Arabic untouched.
5. **Login-redirect oddity root-caused and fixed.** Cause: after the shell's
   401-bounce, React Query cached `me: null`; post-login
   `invalidateQueries(me)` marks it stale but nothing refetches (no active
   observer on /login), so on `/today` AppLayout read the stale `null`
   synchronously and bounced back to /login before the refetch landed. Fix:
   `LoginPage` (and the wizard) now `removeQueries(me)` before navigating, and
   AppLayout redirects only on a SETTLED null (`!isFetching`). Reproduced the
   original scenario in-browser (bounce → sign-in) — lands and stays on /today.
   Per O7: bind/serve configuration unchanged; auth remains the stub until the
   last milestone.

## Verification

- `tools/ci.sh --fast`: **all gates green** — tokens/locales/fonts/PWA sync,
  contrast, logical CSS, strings, invariants, tsc, eslint, 298 client unit
  tests (incl. new `SetupPage.test.tsx`), fixture determinism
  (`instance.bootstrapped` emitted once — single-shot by design, see
  `fixtures/journal.py SINGLE_SHOT_TYPES`), **555 API tests** (incl. 9 new in
  `tests/test_bootstrap.py`: empty-store 201, login-after, show_profile +
  journal rows, empty-but-present store, seeded 409, nonce replay, second
  attempt 409, validation 422, honest-empty health/today).
- OpenAPI export regenerated (`contracts/openapi.json`).

## Owner test (10 min) — executed 2026-07-25 in-browser, all pass

- Fresh install (no `var/`): `/` → login page → "Set up your Deewan" →
  Begin setup → wizard (account: monzir/منذر/Monzir; show: «السن والكون» /
  El-Sinn wel-Kawn; slug auto-derived `el-sinn-wel-kawn`, editable) →
  Create my show → signed in automatically → **Today, honestly empty**:
  "Nothing needs you", "No episode in flight", zero runs, no provider banner,
  no numbers the owner didn't create; status dot **healthy**.
- Settings → Show renders the manifest (id fixed, name configurable).
- `/ops/health`: providers empty, engine keys honestly "Not configured".
- Journal: exactly one `instance.bootstrapped` (visible via `/api/journal`
  → Activity page; also `var/data/journal.jsonl`).
- **Break it:** bootstrap again (fresh nonce) → 409 `already-bootstrapped`,
  user_count still 1; `/setup` afterwards → "Already set up → Go to sign in";
  login before bootstrap → 503 `not-provisioned` pointing at /setup;
  sign-out → `/today` → bounced to login → sign-in → lands on Today (redirect
  fix holds under the defect's own preconditions).

## To re-run the owner test from scratch

```bash
lsof -nP -iTCP:8787 -sTCP:LISTEN -t | xargs kill; rm -rf var
bash api/run.sh          # API :8787
npm run dev              # SPA :5173 → open http://localhost:5173
```

Note: a session cookie from an earlier install survives a store wipe (cookie
carries identity; stub auth is by design until the auth milestone). If the
browser lands in a degraded shell instead of the wizard after a wipe, sign out
(or clear cookies) first.

## Known gaps carried forward (by design)

- Today's "Recent activity" panel reads the catalog `journal` table, so live
  overlay events appear there only after the projector lands (M1); the
  Activity page and SSE already show them.
- `/api/health` shape unchanged; real aggregation (store/journal/jobs/disk) is
  M8. Settings→Show's config-file lane still reports "no config file" (real
  config lanes land with their slices).
