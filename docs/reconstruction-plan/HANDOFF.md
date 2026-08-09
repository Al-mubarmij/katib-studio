# HANDOFF — Deewan reconstruction, ready for implementation

Written 2026-07-25 at the end of the planning session. Read this first, then
[README.md](README.md) for the document index. **Planning is complete and owner-corrected
(Rev 2); no product code has been modified. The next step is implementation, starting at
slice M0.**

## State of play

- The full reconstruction plan (13 documents, 00–11 + README) lives in this directory. It was
  produced by an evidence audit (static + runtime), adversarially verified by a fresh-context
  pass (verdict: approve-with-fixes; all 20 fixes applied), then revised end-to-end after the
  owner's corrections (Rev 2 — see the Rev 2 note in README.md and doc 11 for what changed).
- Verification already performed on this machine: 546 API tests + 295 frontend tests green;
  all four contract gates green (logical-css, strings, invariants, contrast); tsc clean;
  fixtures determinism verified; targeted Playwright 19/23 (the 4 failures are the known
  P2-10 fixture-clock defect, not regressions); app inspected in browser in Arabic and English;
  fresh-install (empty-store) behavior verified at runtime.

## Binding owner rulings (never re-litigate; full list in doc 11 and memory)

1. **No fixtures anywhere in the product.** Generator = test suite only. Real data only.
2. **Analytics is core** (playlist harvest, stats, comments, performance joins — in the MVP).
3. Every past episode has **two documents: research + script**. A **new episode starts with
   research only** — no script, no YouTube link — and that is a NORMAL state, never an error.
4. **The script is what was said on air.** No transcription/ASR, ever. Claims flip
   drafted→aired when the episode is linked to its video.
5. **New surfaces: English chrome.** Existing Arabic untouched. Content always Arabic.
   The ar/en string-parity gate is relaxed for NEW keys during the MVP.
6. **The owner controls everything** — no builder-imposed locks; ceremonies are confirmations.
7. **Security/auth: not a concern now.** Stub auth stays; auth is the last milestone before
   any exposure. Don't spend effort on it.
8. The `fixtures/samples/san3/` files are **SEASON 1** (folder name misleads).
9. Model/API keys come from the owner when reached (M2/M6); everything stays dormant-capable.
10. Execution follows M0–M9 (doc 07) — each slice ends owner-black-box-testable.

## Open decisions (ask the owner before the relevant slice, not before M0)

- MVP provider set (recommended: Anthropic + one OpenAI-compatible wire covering
  DeepSeek/Ollama chat+embeddings) — needed at M2.
- Whether to remove `fixtures/samples/san3/` from the public repo (they become the first real
  corpus, imported through intake in M1, either way).

## Start here (first work)

**Slice M0 — Real start** (doc 07): `busclient/bootstrap.py` + `POST /api/bootstrap` (valid only
on an empty store; creates owner + show_profile through the write door) + first-run wizard
replacing the inert `SetupPage` + removal of every fixture path from the product + deletion of
the `evt-fixture-*` SSE heartbeat + relaxing the string-parity gate for new keys. Also
root-cause the login-redirect oddity (UI login returns 200 but doesn't navigate; direct
navigation works). First PR: bootstrap endpoint + pytest (bootstrap-on-empty succeeds,
bootstrap-on-seeded 409s, login works after), then the wizard.

## Environment facts (cost time to discover — don't rediscover)

- This working copy is a **git-less file export** (master @ `de2acf5` per CONTINUE_NEXT.md).
  If pushing work upstream matters, re-clone github.com/Al-mubarmij/deewan first and port the
  `docs/reconstruction-plan/` directory over.
- macOS/arm64 quirks: the npm lockfile is Linux-built — install the three native modules in
  ONE command or npm drops the others:
  `npm install --no-save @rollup/rollup-darwin-arm64 lightningcss-darwin-arm64 @tailwindcss/oxide-darwin-arm64`
  (pin versions to the installed rollup/lightningcss/oxide). `npm run verify`'s typecheck step
  breaks under npm 10 — run `npx tsc -p tsconfig.app.json --noEmit` inside `app/` instead.
  Fonts need `bash tools/fetch-fonts.sh` (uses `md5sum`; shim with `md5 -q` on macOS).
  API venv: `python3.11 -m venv api/.venv && api/.venv/bin/pip install -r api/requirements.txt`.
- Run: `bash api/run.sh` (API :8787) + `npm run dev` (SPA :5173). Sign in as `monzir` — but note
  login currently REQUIRES a fixture-seeded store; that is exactly what M0 removes. To see the
  current app before M0, generate fixtures (`npm run fixtures` with python3.11) — after M0,
  never again.
- As of the end of the planning session, an API (:8787) and Vite (:5173) instance may still be
  running on this machine; kill them freely
  (`lsof -nP -iTCP:8787 -sTCP:LISTEN -t | xargs kill`, same for 5173).
- `/api/health` currently serves FIXTURE provider data; `/api/engine/status` is the real one —
  don't be fooled while diagnosing (fixed in M8, seeded-data removal in M0).

## Where the details live

| Question | Document |
|---|---|
| What's real vs fake in the code, with file:line | 01 |
| The two user journeys J1/J2 + per-route verdicts | 03 |
| Two-document model, lifecycle, editability, corrections | 04 |
| Flows (13 Mermaid diagrams, existing vs new) | 05 |
| Components to build and where they seam in | 06 |
| Slice-by-slice build plan M0–M9 with owner test scripts | 07 |
| Post-MVP order + proof gates | 08 |
| Failure matrix + backup/migration runbook | 09 |
| Acceptance rows (J1/J2) + gates | 10 |
| Gap analysis + opportunity map (why Rev 2 looks like this) | 11 |
