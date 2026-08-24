# Launcher prompt — current Studio cold start

**Superseded (2026-08-24, records pass; see ADR 0109 and its addendum).** The cold-start
ritual this file used to script — seven documents read in order — is exactly what that
records pass replaced: the session start is now `CLAUDE.md` (auto-loaded) →
[`HANDOFF.md`](HANDOFF.md) → [`NOW.md`](NOW.md), two small window files, with the
registries opened on demand: `docs/studio/FEATURE-REGISTER.md` before touching any
recovered feature, and [`OPEN-QUESTIONS.md`](OPEN-QUESTIONS.md) §A raised early in a
session. The old seven-step text is preserved verbatim in
[`reference/now-archive-2026-08.md`](reference/now-archive-2026-08.md)'s era and in git
history; keeping a second, competing entry point current forever was the drop-failure the
records pass closed.

Everything this file ever pointed at remains **planning only, not standing implementation authorization** — a build unit still needs the owner to adopt it (ADR 0006), and the live stop boundary lives in `NOW.md`.
