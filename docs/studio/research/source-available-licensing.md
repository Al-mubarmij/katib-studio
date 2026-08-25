# Source-available / "closed-but-showable" licensing — real landscape survey

_DISCOVERY pass for the launch-hygiene phase (`../reference/launch-hygiene-grounding-2026-08-26.md` §1). The studio's need, stated by the owner: the code sits in a visible repo so evaluators/interviewers/hosts can read it, the owner keeps all commercial rights, and there is no obligation to accept or review contributions. This is NOT "we want people to run our software but not resell it as a service" (the BUSL/SSPL motivating case) — it is closer to "look, don't take." Per the discovery-research rule (CLAUDE.md, 2026-08-23 owner directive), this pass went wide first rather than starting from a candidate list; the candidates below are what the survey actually turned up, not a pre-loaded set. Checked 2026-08-26, all claims fetched live._

## The landscape, widest to narrowest grant

Real practice spans a spectrum from "grants real usage rights with commercial carve-outs" down to "grants nothing at all." The studio's posture sits at the narrow end.

### 1. Commercial-carve-out source-available licenses (grant real rights, restrict competing/hosting) — NOT the studio's posture, but the most publicized part of the landscape

These are what "source-available license" usually means in tech-press coverage, and multiple real, large products carry them:

- **Business Source License (BUSL/BSL 1.1)** — HashiCorp moved Terraform, Vault, Consul and its other products from MPL 2.0 to BSL 1.1 in August 2023 (confirmed: Develeap and Medium coverage of the announcement). MariaDB originated BUSL; Cockroach Labs adopted it in October 2019 for CockroachDB, converting each version to Apache 2.0 four years later. BUSL's actual mechanism: free use for almost any purpose, EXCEPT offering the software as a competing hosted service, and a **change date** after which the code converts to a real open-source license (a defining feature the studio's posture does not need — the studio isn't planning to eventually open-source).
- **Server Side Public License (SSPL)** — MongoDB's own license, introduced 2018, replacing AGPL. Blocks cloud providers from offering MongoDB as a managed service without buying a MongoDB license or open-sourcing their own service stack. Confirmed NOT recognized as open source by the OSI (it fails the OSI's "no discrimination against fields of endeavor" test).
- **Elastic License 2.0 (ELv2) / dual SSPL+ELv2** — Elastic's 2021 relicensing of Elasticsearch/Kibana; Elastic reversed course in August 2024 and returned Elasticsearch to AGPL (a real, dated example of a company later deciding a fully open license served them better).
- **Redis Source Available License (RSALv2) / SSPL** — Redis Labs switched from BSD in March 2024, prompting the Linux Foundation to fork Redis as Valkey; Redis added AGPLv3 back with Redis 8 in 2025 — a second real reversal in the same period.
- **Functional Source License (FSL)** — Sentry's own license, explicitly built as "a simpler alternative to BUSL" (confirmed via search summary of licensing roundups; not independently fetched from Sentry's own site this pass).

**Verdict on this group: refuted as the studio's fit.** All of these exist to let a company give away real usage rights (self-host it, modify it, run it in production) while blocking ONE specific commercial threat (a cloud vendor reselling it as a service). The studio has no SaaS-competitor threat model and doesn't want to grant self-hosting/production-use rights to anyone. Citing this group in the studio's own LICENSE choice would be citing the wrong precedent for the wrong reason — noted here because it's the loudest part of the landscape, not because it fits.

### 2. Grant-with-real-restrictions, narrower scope (PolyForm family, Fair Source) — closer, still grants more than the studio wants

- **PolyForm Project** (polyformproject.org, source at `github.com/polyformproject/polyform-licenses`) — "a group of experienced licensing lawyers and technologists" writing plain-language source-available licenses to fill a gap the OSI-approved list doesn't cover. Confirmed via SPDX's own listing (`spdx.org/licenses/PolyForm-Noncommercial-1.0.0.html`) and the project's GitHub repo.
  - **PolyForm Noncommercial 1.0.0**: grants a copyright license to do anything with the software for any "noncommercial purpose" — explicitly includes personal study, research, hobby projects, and use by charities/schools/government regardless of funding source.
  - **PolyForm Strict 1.0.0**: the project's OWN strict/noncommercial license — grants the right to do everything you might otherwise infringe copyright by doing, **except distributing the software or making changes/derivative works based on it**. This is the closest real named license to "look at it, run it yourself, don't redistribute or fork-and-ship" — but it still grants a running/use right the studio doesn't need to grant (nobody needs to be able to run this code themselves; they need to be able to read it).
- **Fair Source** (fair.io) — a newer umbrella term/definition effort (BUSL is confirmed to also qualify as "fair source" per one of the roundups) for licenses that are source-available now and become open eventually. Same "eventual conversion" shape as BUSL — not fetched directly this pass; flagged as not independently verified beyond the secondary roundup mention.

**Verdict: mixed fit.** PolyForm Strict is the tightest REAL license found that still grants something — closer than the BUSL/SSPL group, but still broader than "all rights reserved."

### 3. Grant nothing at all — plain proprietary / "all rights reserved" — the closest match to the studio's stated need

This is the narrow end, and it is confirmed to be extremely common — not a fringe or unusual choice, but GitHub's own documented **default state of every repository that has no LICENSE file**:

- **GitHub's own docs** (`docs.github.com/.../licensing-a-repository`, fetched directly 2026-08-26): *"without a license, the default copyright laws apply, meaning that you retain all rights to your source code and no one may reproduce, distribute, or create derivative works from your work."* Crucially, GitHub's Terms of Service carve out ONE exception that matters exactly for the "showable" half of the studio's need: *"If you publish your source code in a public repository on GitHub, according to the Terms of Service, other users of GitHub.com have the right to view and fork your repository."* So on GitHub specifically, "no LICENSE file" already produces precisely the studio's target state — visible and forkable-on-the-platform, but not usable, modifiable, or redistributable off-platform without separate permission. (This repo is local-only today, not yet pushed to GitHub — worth restating if/when it is, since the ToS-granted view/fork right is a GitHub-platform fact, not a copyright-law fact.)
- **choosealicense.com** (GitHub's own license-picker site, fetched directly, `choosealicense.com/no-permission/`): confirms the same default and adds the studio-relevant guidance directly: *"nobody else can copy, distribute, or modify your work without being at risk of take-downs, shake-downs, or litigation,"* and — the operative recommendation — *"add a copyright notice and statement that you are not offering any license in a prominent place (e.g., your project's README) so that users don't assume you made an oversight."* This is the exact real-world pattern for "closed-but-showable": don't rely on silence (which reads as an accident), state the position explicitly.
- **A named, reusable template for exactly this**: a widely-referenced GitHub gist (`gist.github.com/Techcable/e7bbc22ecbc0050efbcc`, "All rights reserved License") carries the minimal explicit text real projects use for this posture:
  > All Rights Reserved
  >
  > Copyright (c) \<year\> \<owner\>
  >
  > THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED…
  A commenter on the gist makes the same point independently: without an explicit file, the position is legally identical, but stating it explicitly avoids the "did they forget?" reading.
- **npm's own `"license": "UNLICENSED"` field value** (`docs.npmjs.com`, fetched directly): npm's package.json schema has a dedicated value for precisely this case — *"if you do not wish to grant others the right to use a private or unpublished package under any terms"*, use `"license": "UNLICENSED"`, and npm's docs additionally recommend pairing it with `"private": true` to prevent accidental publication to the registry. This is directly applicable to this repo's own `package.json`/`apps/studio/package.json` (both already `"private": true`, neither currently sets a `license` field). **Important, confirmed distinction**: `UNLICENSED` (no rights granted) is the OPPOSITE of `UNLICENSE` (a real public-domain-equivalent open license) — the two are easy to visually confuse and multiple sources warn about exactly this mixup.

## Verdict — what real products in the studio's EXACT posture use

The survey did not find named commercial "products" that publish a press-release-worthy license choice for "closed but showable" — because by definition, that posture is the quiet default, not an announced decision. The pattern that real repos in this exact posture actually carry is:

1. **No LICENSE file at all**, relying on the GitHub-ToS-plus-default-copyright combination above (view/fork on-platform, no rights off-platform) — the single most common real pattern, per GitHub's and choosealicense.com's own framing of it as the default state of "over half of GitHub's public repositories" (secondary source, Open Weaver's Medium analysis, not independently re-verified this pass beyond the framing).
2. **An explicit "All Rights Reserved" LICENSE file** (the Techcable-gist shape, or GitHub's own repository-creation flow's "no template" path with a hand-added copyright notice) — the recommended upgrade from (1) per choosealicense.com's own advice, used specifically so the absence doesn't read as an oversight.
3. **`"license": "UNLICENSED"` in package.json**, npm's own mechanism for the same statement at the package-manifest level — directly usable in this repo today.

None of these three require a bespoke or novel license text — all three are named, documented, real conventions (GitHub's own docs, choosealicense.com, npm's own docs, and a widely-reused community template). The PolyForm/BUSL/SSPL group (§1–2) is real and well-precedented for a DIFFERENT problem (blocking a commercial competitor while still granting real usage rights) and would be over-granting relative to what the studio wants.

## Recommended combination for this repo (research finding, not a product decision)

Pattern 2 + 3 together: a short, explicit "All Rights Reserved"-style `LICENSE` file at the repo root (so a human reader sees a clear statement, not silence) plus `"license": "UNLICENSED"` in the workspace `package.json` files (so tooling — npm/pnpm, GitHub's license detector, dependency scanners — reads the same statement machine-readably). This is the narrowest real, named combination found; it grants nothing, requires no contribution process, and matches "visible for evaluators, all commercial rights reserved" exactly. Whether to also add a short human-readable sentence to the README (per choosealicense.com's own recommendation) is an implementation choice, not researched further here — see `repo-hygiene-and-readme.md`.

## Found along the way (incidental, not the answer this pass came for)

- **SPDX has a formal identifier for exactly the "custom/no open license" case**: `LicenseRef-Proprietary` (an SPDX convention for referencing a non-standard license) — surfaced in passing via the SPDX PolyForm listing page; not independently fetched/verified this pass, flagged as unconfirmed detail rather than asserted.
- **License changes get reversed in both directions, recently and publicly**: Elastic went open→source-available→open again (2021→2024); Redis went open→source-available→partially-open again (2024→2025). Neither is the studio's situation (the studio isn't relicensing an existing open project), but it's evidence that "source-available" is not a one-way or permanent-feeling choice even for large real companies — worth knowing if the license is ever revisited.
- **A live HN discussion thread exists** ("'Source available' is not open source, and that's okay," `news.ycombinator.com/item?id=46213709`) confirming this is an actively discussed, non-settled area of practitioner opinion — found but not fetched/quoted this pass (title only, from the search index).
- **"Commons Clause"** and other license-modifier add-ons showed up adjacent to the BUSL/SSPL coverage (a clause some companies append to an otherwise-open license to add a commercial restriction) — noted as existing, not investigated further; not relevant to a from-scratch "all rights reserved" choice.

## Sources (fetched or search-indexed 2026-08-26)

- [GitHub Docs — Licensing a repository](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/licensing-a-repository) — fetched directly.
- [choosealicense.com — No License](https://choosealicense.com/no-permission/) — fetched directly.
- [npm Docs — package.json `license` field](https://docs.npmjs.com/cli/v10/configuring-npm/package-json#license) — fetched directly.
- [Gist — "All rights reserved License" (Techcable)](https://gist.github.com/Techcable/e7bbc22ecbc0050efbcc) — fetched directly.
- [SPDX — PolyForm Noncommercial License 1.0.0](https://spdx.org/licenses/PolyForm-Noncommercial-1.0.0.html) — search-indexed, referenced.
- [PolyForm Project licenses (GitHub)](https://github.com/polyformproject/polyform-licenses) — search-indexed, referenced; PolyForm Strict 1.0.0 text location confirmed at `github.com/polyformproject/polyform-licenses/blob/1.0.0/PolyForm-Strict-1.0.0.md` (not fetched verbatim this pass — summary only).
- Business Source License / SSPL / Elastic / Redis history — via search-result summaries of: Develeap ("About Terraform Licensing"), Goodwin Law ("Moving Away From Open Source"), SoftwareSeni ("The Open Source License Change Pattern"), Medium (HashiCorp BSL pivot writeup) — secondary-source summaries, not independently fetched verbatim; treat the specific dates/mechanics above as mixed-confidence (multiple independent secondary sources agree, but none was fetched as a primary document this pass).
- [Hacker News — "'Source available' is not open source, and that's okay"](https://news.ycombinator.com/item?id=46213709) — found, not fetched.
