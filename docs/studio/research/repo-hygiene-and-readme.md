# Repo hygiene and README shape

**Provenance:** the model that wrote this entry was not recorded — it predates the provenance rule (ADR 0159, 2026-09-03).

**Index summary (moved from INDEX.md on 2026-09-03):** the section skeleton real, well-regarded local-first/editor app READMEs use (surveyed 3-4 real repos), the standard `git rm -r --cached` + `.gitignore` pattern for untracking already-committed build artifacts with the honest caveat that history still holds the blobs, and the named standard tools for a full history rewrite (recorded only — not to be run this phase). Checked 2026-08-26.

_IMPLEMENTATION grounding for the launch-hygiene phase (`../reference/launch-hygiene-grounding-2026-08-26.md` §2–3). Two questions: (a) what section skeleton do real, well-regarded local-first/editor app READMEs actually use, in plain-honest-no-marketing register; (b) the standard, sourced pattern for untracking already-committed build/report junk (this repo's own case: `app/e2e/.report/` + `app/e2e/.results/`, ~90MB of tracked Playwright traces) — with the honest caveat about git history. Checked 2026-08-26._

## Part (a) — README section skeletons, five real repos surveyed

Fetched directly (raw README.md from each repo's default branch), section headings only, to see the SHAPE rather than the content:

| Repo | Opens with | Core sections, in order (abridged to the shape) | License section? |
|---|---|---|---|
| **Excalidraw** (`excalidraw/excalidraw`) | Features list | Features → excalidraw.com → **Quick start** → **Contributing** → Integrations → Who's integrating → Sponsors | No dedicated section (stated inline as "free, open source" in Features) |
| **Joplin** (`laurent22/joplin`) | Donate badges | Description → **Help and Documentation** → Donations → Sponsors → Community → **Contributing** → Warrant Canary → Contributors | No dedicated section |
| **Logseq** (`logseq/logseq`) | One-line tagline, then badges | Why Logseq? → **How can I use it?** (getting started) → **Learn more** (docs links) → Support → Feature requests → Plugin API → **Contributing** → Inspiration → Thank You | No dedicated section |
| **tldraw** (`tldraw/tldraw`) | One-line "what is this," then badges | Feature highlights → Who's using it → **Quick start** → Starter kits → **Local development** → **Documentation** → Community → **Contributing** (explicitly: *not currently accepted*, redirect to issues) → **License** (explicit, dev-vs-production terms) → Trademarks → Contributors → Star history | **Yes, explicit and detailed** |
| **Zed** (`zed-industries/zed`) | Badges, then one-line description | (title/tagline) → **Installation** → **Developing Zed** (build docs link) → **Contributing** (+ hiring note) → **Licensing** (explicit, GPL-3.0-or-later + Apache-2.0 components, cargo-about compliance) → Sponsorship | **Yes, explicit** |

**The common core, present in all five in some form:** (1) a short, plain, one-line "what this is" statement before any badges/marketing — universal; (2) a run/build/quick-start section — universal, named differently (Quick start / How can I use it? / Local development / Installation); (3) a pointer to fuller docs elsewhere rather than reproducing them — universal; (4) a Contributing section — universal, but its CONTENT varies from "here's how" (Excalidraw, Joplin, Logseq) to an explicit **"not currently accepted"** (tldraw) — tldraw is the direct precedent for a repo that wants visibility without inviting contribution; (5) License — present as an explicit, separate, named section in exactly the two repos with a non-default or notable license (tldraw's dual-tier commercial terms, Zed's dual GPL/Apache split); the three plain-MIT/AGPL projects (Excalidraw, Joplin, Logseq) fold the license into one line elsewhere instead of giving it its own section — suggesting a NON-standard license (which this studio's will be, per `source-available-licensing.md`) is exactly the case that earns its own explicit section, not an aside.

**Register**: none of the five is pure marketing copy — even Excalidraw and Logseq's more feature-forward openers state plainly what the tool does in the first sentence before any claim-making. tldraw and Zed are the plainest/most matter-of-fact of the five (shortest opening line, least adjective density) — the closest register match to "plain, honest, no marketing" as stated in the phase brief.

**Recommended skeleton for this repo's `apps/studio` README** (a synthesis of the confirmed common core, not itself a transcribed precedent): one-line what-it-is → run/build commands → pointer to `docs/studio/` (HANDOFF.md → NOW.md, per this repo's own existing convention) rather than reproducing docs → a License section stating the studio's own posture explicitly (per `source-available-licensing.md`'s recommended "All Rights Reserved" + `UNLICENSED` combination) → a short Contributing line following tldraw's precedent if the posture is genuinely closed to contributions.

## Part (b) — untracking already-committed build/report artifacts

**The standard pattern, confirmed from Git's own documentation** (`git-scm.com/docs/gitignore`, fetched directly): adding a pattern to `.gitignore` alone does **not** stop tracking a file that is already committed — quoted directly: *"Files already tracked by Git are not affected; see the NOTES below for details."* The NOTES section gives the required two-step fix, quoted directly: *"To stop tracking a file that is currently tracked, use `git rm --cached` to remove the file from the index. The filename can then be added to the `.gitignore` file to stop the file from being reintroduced in later commits."*

Applied to this repo's known tracked junk (`app/e2e/.report/`, 40 files/~50MB; `app/e2e/.results/`, 22 files/~48MB — both counts confirmed via `git ls-files` + `du -sh` this session):

```
git rm -r --cached app/e2e/.report app/e2e/.results
```
— then add both paths to `.gitignore` (the repo's existing `.gitignore` already ignores `app/test-results/` and `app/playwright-report/`, confirmed on disk, so `.report`/`.results` are a second, differently-named Playwright output pair that was simply missed) — then commit both the removal and the `.gitignore` addition together, which removes the files from the **working tree's tracked set going forward** without touching history.

**The honest caveat, confirmed from GitHub's own docs** (`docs.github.com/.../removing-sensitive-data-from-a-repository`, fetched directly): `git rm --cached` + a new commit does **not** remove the old blobs from history — anyone with the earlier commit SHAs (or a clone/fork made before the removal) can still retrieve them. GitHub's own docs make the general point about history rewrites in a directly transferable way, quoted: *"If you only rewrite your history and force push it, the commits with sensitive data may still be accessible elsewhere: In any clones or forks of your repository; Directly via their SHA-1 hashes in cached views on GitHub; Through any pull requests that reference them."* (This repo is local-only today with no remote/forks, which lowers the real-world exposure, but the mechanical fact — old blobs persist in history — holds regardless of whether a remote exists yet.)

**The named standard tools for a FULL history rewrite** (recorded only, per the phase brief — not to be run this phase):
- **`git filter-repo`** — confirmed as GitHub's own current recommendation for rewriting history (`docs.github.com`, fetched directly: GitHub's docs specifically walk through `git-filter-repo` with a `--sensitive-data-removal` flag, version ≥2.47) and confirmed via `github.com/newren/git-filter-repo` as the actively maintained, `git`-project-endorsed replacement for the old `git filter-branch` (git's own project documentation states filter-branch's problems "cannot be backward compatibly fixed" and recommends against continuing to use it — per search-indexed secondary summary, not independently fetched from git-scm.com this pass).
- **BFG Repo-Cleaner** (`rtyley/bfg-repo-cleaner`) — a real, widely-used alternative, purpose-built for exactly "remove large blobs from history," commonly cited (per search-indexed secondary sources) as 10-720x faster than `filter-branch` for that narrower job; simpler than `filter-repo` for a pure "delete these big files" case, less general-purpose. **GitHub's own docs notably do NOT recommend it** (confirmed: the fetched GitHub page recommends `git-filter-repo` and does not mention BFG as an alternative) — worth knowing if a future decision leans on "what does GitHub itself say to use."
- Either tool requires a coordinated force-push and, per GitHub's own quoted warning above, does not retroactively invalidate anything already cloned/forked/cached — a real, permanent limitation of history rewriting in general, not a tool shortcoming.

**Verdict for this phase**: `git rm -r --cached` + `.gitignore` is sufficient and is the correct, minimal, sourced fix for the stated goal (stop the ~90MB from growing the tracked set further and stop it showing up in future `git status`/clones' working tree). A full history rewrite is a separate, larger, riskier operation correctly out of scope this phase — recorded here so it isn't reinvented if raised later.

## Sources (fetched 2026-08-26 unless noted)

- [Excalidraw README](https://raw.githubusercontent.com/excalidraw/excalidraw/master/README.md) — fetched directly.
- [Joplin README](https://raw.githubusercontent.com/laurent22/joplin/dev/README.md) — fetched directly.
- [Logseq README](https://raw.githubusercontent.com/logseq/logseq/master/README.md) — fetched directly.
- [tldraw README](https://raw.githubusercontent.com/tldraw/tldraw/main/README.md) — fetched directly.
- [Zed README](https://raw.githubusercontent.com/zed-industries/zed/main/README.md) — fetched directly.
- [git-scm.com — gitignore documentation](https://git-scm.com/docs/gitignore) — fetched directly, NOTES section quoted verbatim.
- [GitHub Docs — Removing sensitive data from a repository](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository) — fetched directly, quoted verbatim.
- [git-filter-repo (GitHub)](https://github.com/newren/git-filter-repo) — search-indexed, referenced.
- [BFG Repo-Cleaner (GitHub / rtyley.github.io)](https://rtyley.github.io/bfg-repo-cleaner/) — search-indexed, referenced.
- Repo facts (tracked file counts/sizes, existing `.gitignore` content) — confirmed directly via `git ls-files`/`du -sh`/`cat .gitignore` this session, not external.
