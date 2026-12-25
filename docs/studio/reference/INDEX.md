# Reference index

_Evidence, never authority. A file here is opened only when a roadmap row or an ADR names it; what was decided is in [`../decisions/`](../decisions/README.md) and what comes next is in [`../roadmap.md`](../roadmap.md) (ADR 0221 level 6)._

_A new file in this folder gets a row below in the commit that creates it, or the reachability guard in `apps/studio/src/app/records-reachability.test.ts` fails. A file in `patterns/` gets its row in `patterns/INDEX.md` instead (ADR 0241)._

_A file a later file replaces carries a one-line banner under its title naming what replaced it, or it moves to `../../_archive/<date>/` with `git mv` and a line in that folder's `_WHY-ARCHIVED.md`. Nothing here is deleted._

_`Feeds` is the ADR numbers or the roadmap row the file serves. `—` means nothing in the record names it; that is a fact about the file, not a fault in the row._

_The rows are markdown only, as the guard is. The folder also holds three HTML mockups and the 2026-08-18 production package's own CSV, TXT and HTML output (`production-run-2026-08-18-review/package/`)._

## Grounding (72)

_A feature or a phase mapped to a real implementation and to the control the studio already ships, written before the code._

| File | Feeds | Date |
|---|---|---|
| [a11y-hardening-grounding-2026-08-26.md](a11y-hardening-grounding-2026-08-26.md) | 0122-0125 | 2026-08-26 |
| [build-wave-grounding-2026-08-27.md](build-wave-grounding-2026-08-27.md) | 0004 0041 0054 0063 0132-0133 0135-0145 0149 | 2026-08-27 |
| [c0-grounding-2026-09-11.md](c0-grounding-2026-09-11.md) | C0 0223 | 2026-09-11 |
| [c1-cards-grounding-2026-09-12.md](c1-cards-grounding-2026-09-12.md) | C1 0233 | 2026-09-12 |
| [canvas-markup-conventions-2026-08-17.md](canvas-markup-conventions-2026-08-17.md) | 0028 | 2026-08-17 |
| [co-writing-grounding-2026-09-17.md](co-writing-grounding-2026-09-17.md) | 0235 | 2026-09-17 |
| [co-writing-whole-project-grounding-2026-09-23.md](co-writing-whole-project-grounding-2026-09-23.md) | T1 0235 | 2026-09-23 |
| [co-writing-brief-t1-8-2026-09-23.md](co-writing-brief-t1-8-2026-09-23.md) | T1-8 0235 | 2026-09-23 |
| [shared-projects-grounding-2026-09-23.md](shared-projects-grounding-2026-09-23.md) | S-1 0236 | 2026-09-23 |
| [shared-projects-brief-s-2-2026-09-23.md](shared-projects-brief-s-2-2026-09-23.md) | S-2 0236 | 2026-09-23 |
| [shared-projects-brief-s-3-2026-09-23.md](shared-projects-brief-s-3-2026-09-23.md) | S-3 0236 | 2026-09-23 |
| [shared-projects-brief-s-4-2026-09-23.md](shared-projects-brief-s-4-2026-09-23.md) | S-4 0236 | 2026-09-23 |
| [shared-projects-brief-s-5-2026-09-23.md](shared-projects-brief-s-5-2026-09-23.md) | S-5 0236 | 2026-09-23 |
| [shared-projects-brief-s-6a-2026-09-23.md](shared-projects-brief-s-6a-2026-09-23.md) | S-6a 0236 | 2026-09-24 |
| [shared-projects-brief-s-6b-2026-09-23.md](shared-projects-brief-s-6b-2026-09-23.md) | S-6b 0236 | 2026-09-24 |
| [shared-projects-brief-s-7-2026-09-24.md](shared-projects-brief-s-7-2026-09-24.md) | S-7 0236 | 2026-09-24 |
| [shared-projects-brief-s-8-2026-09-24.md](shared-projects-brief-s-8-2026-09-24.md) | S-8 0236 | 2026-09-24 |
| [shared-projects-brief-s-9-2026-09-24.md](shared-projects-brief-s-9-2026-09-24.md) | S-9 0236 | 2026-09-24 |
| [shared-projects-brief-s-10-2026-09-24.md](shared-projects-brief-s-10-2026-09-24.md) | S-10 0236 | 2026-09-24 |
| [shared-projects-brief-s-12-2026-09-25.md](shared-projects-brief-s-12-2026-09-25.md) | S-12 0236 0237 | 2026-09-25 |
| [suggesting-mode-grounding-2026-10-16.md](suggesting-mode-grounding-2026-10-16.md) | S-17 0236 | 2026-10-16 |
| [shared-projects-brief-remains-2026-09-24.md](shared-projects-brief-remains-2026-09-24.md) | T1 0236 | 2026-09-24 |
| [shared-projects-brief-windows-fix-2026-09-24.md](shared-projects-brief-windows-fix-2026-09-24.md) | T1 0236 | 2026-09-24 |
| [shared-projects-invention-audit-2026-09-24.md](shared-projects-invention-audit-2026-09-24.md) | T1 0236 | 2026-09-24 |
| [patterns-brief-c-1-2026-09-24.md](patterns-brief-c-1-2026-09-24.md) | C-1 0237 | 2026-09-24 |
| [patterns-brief-c-2-2026-09-24.md](patterns-brief-c-2-2026-09-24.md) | C-2 0237 | 2026-09-24 |
| [co-writing-spike-prosemirror-collab-2026-09-17.md](co-writing-spike-prosemirror-collab-2026-09-17.md) | 0235 | 2026-09-17 |
| [co-writing-spike-yjs-2026-09-17.md](co-writing-spike-yjs-2026-09-17.md) | 0235 | 2026-09-17 |
| [continuation-grounding-2026-08-27.md](continuation-grounding-2026-08-27.md) | 0041 0132 0137 0146-0147 | 2026-08-27 |
| [data-safety-grounding-2026-08-25.md](data-safety-grounding-2026-08-25.md) | 0111-0115 | 2026-08-25 |
| [identity-application-grounding-2026-08-31.md](identity-application-grounding-2026-08-31.md) | 0151-0152 | 2026-08-31 |
| [inline-syntax-design-2026-08-28.md](inline-syntax-design-2026-08-28.md) | 0145 | 2026-08-28 |
| [launch-hygiene-grounding-2026-08-26.md](launch-hygiene-grounding-2026-08-26.md) | 0116-0121 | 2026-08-26 |
| [memory-fix-grounding-2026-08-31.md](memory-fix-grounding-2026-08-31.md) | 0153 | 2026-08-31 |
| [owner-feedback-grounding-2026-08-27.md](owner-feedback-grounding-2026-08-27.md) | 0091 0132-0134 0143-0145 | 2026-08-27 |
| [p10-grounding-2026-08-23.md](p10-grounding-2026-08-23.md) | 0094 0096 0098 | 2026-08-23 |
| [p11-grounding-2026-08-23.md](p11-grounding-2026-08-23.md) | 0100 | 2026-08-23 |
| [p4-grounding-2026-08-22.md](p4-grounding-2026-08-22.md) | 0079 | 2026-08-22 |
| [p5-grounding-2026-08-22.md](p5-grounding-2026-08-22.md) | 0077 0080 | 2026-08-22 |
| [p6-grounding-2026-08-22.md](p6-grounding-2026-08-22.md) | 0082 | 2026-08-22 |
| [p7-grounding-2026-08-23.md](p7-grounding-2026-08-23.md) | 0091 0095 | 2026-08-23 |
| [p8-grounding-2026-08-23.md](p8-grounding-2026-08-23.md) | 0088 0092-0093 0099 0103 | 2026-08-23 |
| [p9-grounding-2026-08-23.md](p9-grounding-2026-08-23.md) | 0087 0097 | 2026-08-23 |
| [perf-resilience-grounding-2026-08-26.md](perf-resilience-grounding-2026-08-26.md) | 0127-0131 | 2026-08-26 |
| [phase3-grounding-2026-08-21.md](phase3-grounding-2026-08-21.md) | 0067 | 2026-08-21 |
| [preview-grounding-2026-08-22.md](preview-grounding-2026-08-22.md) | 0074 | 2026-08-22 |
| [preview-lens-regrounding-2026-08-22.md](preview-lens-regrounding-2026-08-22.md) | 0074 | 2026-08-22 |
| [preview-lens-ux-v2-grounding-2026-08-22.md](preview-lens-ux-v2-grounding-2026-08-22.md) | 0076 | 2026-08-22 |
| [pronunciation-reshaping-grounding-2026-08-22.md](pronunciation-reshaping-grounding-2026-08-22.md) | 0073 | 2026-08-22 |
| [readers-link-grounding-2026-09-17.md](readers-link-grounding-2026-09-17.md) | 0235 | 2026-09-17 |
| [row56-keywords-implementation-spec-2026-08-29.md](row56-keywords-implementation-spec-2026-08-29.md) | 0079 | 2026-08-29 |
| [second-batch-grounding-2026-08-27.md](second-batch-grounding-2026-08-27.md) | 0017 0024-0025 0087 0140 | 2026-08-27 |
| [teleprompter-options-grounding-2026-08-23.md](teleprompter-options-grounding-2026-08-23.md) | 0083-0084 | 2026-08-23 |
| [time-model-grounding-2026-08-23.md](time-model-grounding-2026-08-23.md) | 0078 0172 | 2026-08-23 |
| [translations-manage-languages-grounding-2026-08-22.md](translations-manage-languages-grounding-2026-08-22.md) | 0075 | 2026-08-22 |
| [website-implementation-grounding-2026-08-30.md](website-implementation-grounding-2026-08-30.md) | 0151 | 2026-08-30 |
| [website-spec-pages-2026-08-30.md](website-spec-pages-2026-08-30.md) | — | 2026-08-30 |
| [website-spec-system-2026-08-30.md](website-spec-system-2026-08-30.md) | — | 2026-08-30 |
| [where-the-studio-stands-for-sharing-2026-09-17.md](where-the-studio-stands-for-sharing-2026-09-17.md) | 0234 0011 | 2026-09-17 |
| [podcast-grounding-work-2026-09-25.md](podcast-grounding-work-2026-09-25.md), [tools](podcast-grounding-tools-2026-09-25.md), [hand-off](podcast-grounding-hand-off-2026-09-25.md) | 0238 | 2026-09-25 |
| [phone-design-2026-09-26/phone-design.md](phone-design-2026-09-26/phone-design.md) | 0247 | 2026-09-26 |
| [phone-design-2026-09-26/for-the-owner.md](phone-design-2026-09-26/for-the-owner.md) | 0247 | 2026-09-26 |
| [tablet-design-2026-10-09/tablet-design.md](tablet-design-2026-10-09/tablet-design.md) | 0247 | 2026-10-09 |
| [phone-comments-and-materials-grounding-2026-09-27.md](phone-comments-and-materials-grounding-2026-09-27.md) | 0247 | 2026-09-27 |
| [skim-and-coverage-merge-grounding-2026-09-27.md](skim-and-coverage-merge-grounding-2026-09-27.md) | row 56 | 2026-09-27 |
| [projects-on-the-account-grounding-2026-09-26.md](projects-on-the-account-grounding-2026-09-26.md) | 0248 | 2026-09-26 |
| [server-cost-sizing-2026-09-26.md](server-cost-sizing-2026-09-26.md) | 0249 | 2026-09-26 |
| [sync-mechanisms-grounding-2026-09-28.md](sync-mechanisms-grounding-2026-09-28.md) | 0248 0249 | 2026-09-28 |
| [same-project-open-twice-grounding-2026-10-16.md](same-project-open-twice-grounding-2026-10-16.md) | T0 0256 | 2026-10-16 |
| [tablet-navigation-grounding-2026-10-16.md](tablet-navigation-grounding-2026-10-16.md) | 0247 | 2026-10-16 |
| [tablet-navigation-design-2026-10-16.md](tablet-navigation-design-2026-10-16.md) | 0247 | 2026-10-16 |
| [video-depth-phase-grounding-2026-10-17.md](video-depth-phase-grounding-2026-10-17.md) | P34 AR5 AR12 | 2026-10-17 |
| [web-page-design-2026-12-25.md](web-page-design-2026-12-25.md) | C2 0210 | 2026-12-25 |

## Pattern (1)

_An established UI pattern, its layout and its words, written down from published UI and UX sources, and a journey, the whole path a person takes through those surfaces, in `patterns/` and `patterns/journeys/`. A surface that cites one shows only its words (ADR 0237). They keep their own index (ADR 0241)._

| File | Feeds | Date |
|---|---|---|
| [patterns/INDEX.md](patterns/INDEX.md) | 0237 0241 | 2026-09-25 |

## Walkthrough (37)

_A browser run of a unit after it was built, step by step, with what it actually did._

| File | Feeds | Date |
|---|---|---|
| [ad-cards-walkthrough-2026-09-12.md](ad-cards-walkthrough-2026-09-12.md) | C1 0233 | 2026-09-12 |
| [ad-set-walkthrough-2026-09-05.md](ad-set-walkthrough-2026-09-05.md) | 0206 | 2026-09-05 |
| [bilingual-pair-walkthrough-2026-09-05.md](bilingual-pair-walkthrough-2026-09-05.md) | 0203 | 2026-09-05 |
| [brief-strike-and-read-back-walkthrough-2026-09-11.md](brief-strike-and-read-back-walkthrough-2026-09-11.md) | C0 0226 | 2026-09-11 |
| [campaign-deliverables-walkthrough-2026-09-05.md](campaign-deliverables-walkthrough-2026-09-05.md) | 0213 | 2026-09-05 |
| [co-writing-walkthrough-2026-09-18.md](co-writing-walkthrough-2026-09-18.md) | T1 0235 | 2026-09-18 |
| [copy-checks-walkthrough-2026-09-04.md](copy-checks-walkthrough-2026-09-04.md) | 0191 | 2026-09-04 |
| [export-notes-walkthrough-2026-09-05.md](export-notes-walkthrough-2026-09-05.md) | 0209 | 2026-09-05 |
| [f5-walkthrough-2026-08-20.md](f5-walkthrough-2026-08-20.md) | 0048 | 2026-08-20 |
| [f6-walkthrough-2026-08-20.md](f6-walkthrough-2026-08-20.md) | 0050 | 2026-08-20 |
| [findings-dismissal-walkthrough-2026-09-04.md](findings-dismissal-walkthrough-2026-09-04.md) | 0177 | 2026-09-04 |
| [handoff-ticks-walkthrough-2026-09-05.md](handoff-ticks-walkthrough-2026-09-05.md) | 0218 | 2026-09-05 |
| [handoff-unsaved-documents-walkthrough-2026-09-05.md](handoff-unsaved-documents-walkthrough-2026-09-05.md) | 0217 | 2026-09-05 |
| [help-and-preferences-walkthrough-2026-08-17.md](help-and-preferences-walkthrough-2026-08-17.md) | register | 2026-08-17 |
| [insert-source-passage-walkthrough-2026-09-11.md](insert-source-passage-walkthrough-2026-09-11.md) | C0 0230 | 2026-09-11 |
| [interaction-qa-2026-08-17.md](interaction-qa-2026-08-17.md) | 0023 0034 | 2026-08-17 |
| [job-findings-walkthrough-2026-09-04.md](job-findings-walkthrough-2026-09-04.md) | 0193 | 2026-09-04 |
| [keyword-board-walkthrough-2026-09-11.md](keyword-board-walkthrough-2026-09-11.md) | 0229 | 2026-09-11 |
| [landing-page-walkthrough-2026-09-05.md](landing-page-walkthrough-2026-09-05.md) | 0211 0217 | 2026-09-05 |
| [left-dock-walkthrough-2026-08-17.md](left-dock-walkthrough-2026-08-17.md) | 0023 | 2026-08-17 |
| [line-sheet-walkthrough-2026-09-05.md](line-sheet-walkthrough-2026-09-05.md) | 0214-0215 | 2026-09-05 |
| [live-message-walkthrough-2026-09-11.md](live-message-walkthrough-2026-09-11.md) | C0 0231 | 2026-09-11 |
| [long-video-walkthrough-2026-08-16.md](long-video-walkthrough-2026-08-16.md) | 0023 | 2026-08-16 |
| [names-and-terms-walkthrough-2026-09-04.md](names-and-terms-walkthrough-2026-09-04.md) | 0186 | 2026-09-04 |
| [naming-sheet-walkthrough-2026-09-05.md](naming-sheet-walkthrough-2026-09-05.md) | 0207 | 2026-09-05 |
| [passage-keyword-walkthrough-2026-09-11.md](passage-keyword-walkthrough-2026-09-11.md) | 0228 | 2026-09-11 |
| [pillars-reach-walkthrough-2026-09-11.md](pillars-reach-walkthrough-2026-09-11.md) | C0 0224 | 2026-09-11 |
| [project-first-shell-walkthrough-2026-08-20.md](project-first-shell-walkthrough-2026-08-20.md) | 0049 | 2026-08-20 |
| [read-and-record-walkthrough-2026-08-18.md](read-and-record-walkthrough-2026-08-18.md) | register | 2026-08-18 |
| [reader-awareness-walkthrough-2026-09-04.md](reader-awareness-walkthrough-2026-09-04.md) | 0192 | 2026-09-04 |
| [reading-estimate-walkthrough-2026-09-05.md](reading-estimate-walkthrough-2026-09-05.md) | 0215 | 2026-09-05 |
| [sales-page-walkthrough-2026-09-05.md](sales-page-walkthrough-2026-09-05.md) | 0216 | 2026-09-05 |
| [side-by-side-walkthrough-2026-09-11.md](side-by-side-walkthrough-2026-09-11.md) | C0 0232 | 2026-09-11 |
| [strings-sheet-walkthrough-2026-09-05.md](strings-sheet-walkthrough-2026-09-05.md) | 0212 | 2026-09-05 |
| [studio-chrome-walkthrough-2026-08-17.md](studio-chrome-walkthrough-2026-08-17.md) | 0033 | 2026-08-17 |
| [ui-depth-and-context-menu-probe-2026-08-16.md](ui-depth-and-context-menu-probe-2026-08-16.md) | 0033 | 2026-08-16 |
| [web-page-walkthrough-2026-09-05.md](web-page-walkthrough-2026-09-05.md) | 0210 | 2026-09-05 |

## Assessment (47)

_An audit, a review, or a measured gap between what was claimed and what was there._

| File | Feeds | Date |
|---|---|---|
| [arabic-strings-review-2026-08-24.md](arabic-strings-review-2026-08-24.md) | §A | 2026-08-24 |
| [audit-2026-08-12.md](audit-2026-08-12.md) | 0013 | 2026-08-12 |
| [brief-audit-2026-09-25.md](brief-audit-2026-09-25.md) | 0237 0026 | 2026-09-25 |
| [dependency-majors-2026-09-04.md](dependency-majors-2026-09-04.md) | 0178 | 2026-09-04 |
| [deployment-and-potential-assessment-2026-08-23.md](deployment-and-potential-assessment-2026-08-23.md) | 0111 0116 0202 | 2026-08-23 |
| [design-audit-56watt-2026-08-17.md](design-audit-56watt-2026-08-17.md) | 0033 | 2026-08-17 |
| [format-capability-leakage-audit-2026-08-29.md](format-capability-leakage-audit-2026-08-29.md) | 0149 0169 | 2026-08-29 |
| [format-scope-audit-2026-09-04.md](format-scope-audit-2026-09-04.md) | 0169 | 2026-09-04 |
| [handoff-packet-localization-assessment-2026-08-23.md](handoff-packet-localization-assessment-2026-08-23.md) | 0094 0101-0102 | 2026-08-23 |
| [handoff-packet-naming-assessment-2026-08-23.md](handoff-packet-naming-assessment-2026-08-23.md) | 0086 | 2026-08-23 |
| [overlay-timing-and-shot-list-times-assessment-2026-08-23.md](overlay-timing-and-shot-list-times-assessment-2026-08-23.md) | 0078 0089 | 2026-08-23 |
| [preview-frame-motion-and-overlay-composition-assessment-2026-08-23.md](preview-frame-motion-and-overlay-composition-assessment-2026-08-23.md) | 0090 | 2026-08-23 |
| [CONSOLIDATED-FINDINGS.md](production-run-2026-08-18-review/CONSOLIDATED-FINDINGS.md) | 0040-0041 | 2026-08-18 |
| [FIX-PHASES.md](production-run-2026-08-18-review/FIX-PHASES.md) | 0040 0043 0047-0048 0050 0092 | 2026-08-18 |
| [README.md](production-run-2026-08-18-review/README.md) | 0006 0022 0027 0116 0119 0154 0160 0185 0221 | 2026-08-18 |
| [project-script-article-master.md](production-run-2026-08-18-review/package/project/script-article/01-script/project-script-article-master.md) | — | 2026-08-18 |
| [project-script-newsletter-master.md](production-run-2026-08-18-review/package/project/script-newsletter/01-script/project-script-newsletter-master.md) | — | 2026-08-18 |
| [project-script-thread-master.md](production-run-2026-08-18-review/package/project/script-thread/01-script/project-script-thread-master.md) | — | 2026-08-18 |
| [project-script-master.md](production-run-2026-08-18-review/package/project/script/01-script/project-script-master.md) | — | 2026-08-18 |
| [project-script-script-with-sources.md](production-run-2026-08-18-review/package/project/script/01-script/project-script-script-with-sources.md) | — | 2026-08-18 |
| [production-run-2026-08-18-HANDOFF-NEXT.md](production-run-2026-08-18-review/production-run-2026-08-18-HANDOFF-NEXT.md) | — | 2026-08-18 |
| [production-run-2026-08-18-HANDOFF.md](production-run-2026-08-18-review/production-run-2026-08-18-HANDOFF.md) | — | 2026-08-18 |
| [production-run-2026-08-18-diary.md](production-run-2026-08-18-review/production-run-2026-08-18-diary.md) | — | 2026-08-18 |
| [production-run-2026-08-18-package-qa.md](production-run-2026-08-18-review/production-run-2026-08-18-package-qa.md) | 0081 | 2026-08-18 |
| [production-run-2026-08-18-partial.md](production-run-2026-08-18-review/production-run-2026-08-18-partial.md) | — | 2026-08-18 |
| [production-run-2026-08-18-sitting2-negatives.md](production-run-2026-08-18-review/production-run-2026-08-18-sitting2-negatives.md) | — | 2026-08-18 |
| [production-run-2026-08-18-sitting3-negatives.md](production-run-2026-08-18-review/production-run-2026-08-18-sitting3-negatives.md) | — | 2026-08-18 |
| [production-run-2026-08-18.md](production-run-2026-08-18-review/production-run-2026-08-18.md) | — | 2026-08-18 |
| [register-gap-analysis-2026-08-17.md](register-gap-analysis-2026-08-17.md) | 0023 0031 | 2026-08-17 |
| [root-fixes-2026-08-18.md](root-fixes-2026-08-18.md) | 0039 | 2026-08-18 |
| [ui-craft-audit-2026-08-12.md](ui-craft-audit-2026-08-12.md) | 0013 | 2026-08-12 |
| [website-completeness-gaps-2026-08-30.md](website-completeness-gaps-2026-08-30.md) | — | 2026-08-30 |
| [website-copy-audit-2026-08-30.md](website-copy-audit-2026-08-30.md) | 0151 | 2026-08-30 |
| [website-form-audit-2026-08-30.md](website-form-audit-2026-08-30.md) | 0151 | 2026-08-30 |
| [shared-projects-s-12-left-out-2026-09-25.md](shared-projects-s-12-left-out-2026-09-25.md) | S-12b 0236 | 2026-09-25 |
| [notices-audit-2026-09-25.md](notices-audit-2026-09-25.md) | C-3 C-4 0237 | 2026-09-25 |
| [contrast-audit-2026-09-25.md](contrast-audit-2026-09-25.md) | 0046 0087 | 2026-09-25 |
| [materials-audit-2026-09-25.md](materials-audit-2026-09-25.md) | 0237 0040 | 2026-09-25 |
| [arabic-audit-2026-09-25.md](arabic-audit-2026-09-25.md) | 0237 0183 | 2026-09-25 |
| [sections-audit-2026-09-25.md](sections-audit-2026-09-25.md) | 0237 0242 | 2026-09-25 |
| [annotation-edges-audit-2026-09-25.md](annotation-edges-audit-2026-09-25.md) | 0139 0019 | 2026-09-25 |
| [mobile-a-shape-audit-2026-09-25.md](mobile-a-shape-audit-2026-09-25.md) | 0110 0150 | 2026-09-25 |
| [mobile-page-audit-2026-09-25.md](mobile-page-audit-2026-09-25.md) | 0110 0150 | 2026-09-25 |
| [mobile-instruments-audit-2026-09-25.md](mobile-instruments-audit-2026-09-25.md) | 0110 0150 | 2026-09-25 |
| [first-hand-arabic-walk-2026-09-25.md](first-hand-arabic-walk-2026-09-25.md) | 0242 0243 | 2026-09-25 |
| [first-hand-phone-walk-2026-09-25.md](first-hand-phone-walk-2026-09-25.md) | 0110 0150 | 2026-09-25 |
| [feature-reconciliation-2026-08-12.md](feature-reconciliation-2026-08-12.md) | — | 2026-08-12 |

## Research pass (60)

_What was read in the world and kept whole. The indexed corpus is `../research/INDEX.md`; these are the passes that sit outside it._

| File | Feeds | Date |
|---|---|---|
| [project-awareness-brief-2026-09-25.md](project-awareness-brief-2026-09-25.md) | T1 | 2026-09-25 |
| [project-awareness-2026-09-25/project-awareness-2026-09-25.md](project-awareness-2026-09-25/project-awareness-2026-09-25.md) | — | 2026-09-25 |
| [project-awareness-2026-09-25/web-W1-accessibility-dubbing.md](project-awareness-2026-09-25/web-W1-accessibility-dubbing.md), [W2](project-awareness-2026-09-25/web-W2-broadcast-spoken.md), [W3](project-awareness-2026-09-25/web-W3-versions-localisation.md), [W4](project-awareness-2026-09-25/web-W4-arabic.md), [self](project-awareness-2026-09-25/web-self.md), [rules](project-awareness-2026-09-25/web-rules.md) | — | 2026-09-25 |
| [materials-journey-2026-09-25.md](materials-journey-2026-09-25.md) | 0237 0040 | 2026-09-25 |
| [arabic-project-journey-2026-09-25.md](arabic-project-journey-2026-09-25.md) | 0237 0183 | 2026-09-25 |
| [sections-journey-2026-09-25.md](sections-journey-2026-09-25.md) | 0237 0242 | 2026-09-25 |
| [annotation-edges-2026-09-25.md](annotation-edges-2026-09-25.md) | 0139 0019 0035 | 2026-09-25 |
| [mobile-a-shape-journey-2026-09-25.md](mobile-a-shape-journey-2026-09-25.md) | 0110 0150 | 2026-09-25 |
| [mobile-page-journey-2026-09-25.md](mobile-page-journey-2026-09-25.md) | 0110 0150 | 2026-09-25 |
| [mobile-instruments-journey-2026-09-25.md](mobile-instruments-journey-2026-09-25.md) | 0110 0150 | 2026-09-25 |
| [mobile-instruments-evidence-2026-09-25/choosing-files.md](mobile-instruments-evidence-2026-09-25/choosing-files.md) | 0110 | 2026-09-25 |
| [mobile-instruments-evidence-2026-09-25/export-and-share.md](mobile-instruments-evidence-2026-09-25/export-and-share.md) | 0110 | 2026-09-25 |
| [mobile-instruments-evidence-2026-09-25/production-tools-on-phones.md](mobile-instruments-evidence-2026-09-25/production-tools-on-phones.md) | 0110 | 2026-09-25 |
| [mobile-instruments-evidence-2026-09-25/prompter.md](mobile-instruments-evidence-2026-09-25/prompter.md) | 0110 | 2026-09-25 |
| [mobile-instruments-evidence-2026-09-25/review-history-trash-properties.md](mobile-instruments-evidence-2026-09-25/review-history-trash-properties.md) | 0110 | 2026-09-25 |
| [mobile-instruments-evidence-2026-09-25/second-document-beside.md](mobile-instruments-evidence-2026-09-25/second-document-beside.md) | 0110 | 2026-09-25 |
| [mobile-instruments-evidence-2026-09-25/tables-and-boards.md](mobile-instruments-evidence-2026-09-25/tables-and-boards.md) | 0110 | 2026-09-25 |
| [brief-journey-2026-09-25.md](brief-journey-2026-09-25.md) | 0237 0026 0182 | 2026-09-25 |
| [own-journeys-2026-09-25.md](own-journeys-2026-09-25.md) | 0237 | 2026-09-25 |
| [improvement-plan-2026-09-25.md](improvement-plan-2026-09-25.md) | 0237 T1 | 2026-09-25 |
| [research-2026-09-25-surface-audit.md](research-2026-09-25-surface-audit.md) | 0237 T1 | 2026-09-25 |
| [research-2026-09-25-inefficiency-audit.md](research-2026-09-25-inefficiency-audit.md) | 0237 T1 | 2026-09-25 |
| [research-2026-09-25-features.md](research-2026-09-25-features.md) | 0237 T1 | 2026-09-25 |
| [research-2026-09-25-platforms-V.md](research-2026-09-25-platforms-V.md) | 0237 T1 | 2026-09-25 |
| [research-2026-09-25-platforms-D.md](research-2026-09-25-platforms-D.md) | 0237 T1 | 2026-09-25 |
| [research-2026-09-25-platforms-K.md](research-2026-09-25-platforms-K.md) | 0237 T1 | 2026-09-25 |
| [research-2026-09-25-platforms-C.md](research-2026-09-25-platforms-C.md) | 0237 T1 | 2026-09-25 |
| [c0-operations-harvest-2026-09-11.md](c0-operations-harvest-2026-09-11.md) | C0 0223 | 2026-09-11 |
| [ai-written-code-reception.md](assessment-research-2026-08-23/ai-written-code-reception.md) | — | 2026-08-23 |
| [deployment-and-subscription-costs.md](assessment-research-2026-08-23/deployment-and-subscription-costs.md) | — | 2026-08-23 |
| [market-comparables.md](assessment-research-2026-08-23/market-comparables.md) | — | 2026-08-23 |
| [uae-setup-and-copywriting-gap.md](assessment-research-2026-08-23/uae-setup-and-copywriting-gap.md) | — | 2026-08-23 |
| [research-2026-08-11-copywriting-and-extensibility-synthesis.md](copywriting-studio/research-2026-08-11-copywriting-and-extensibility-synthesis.md) | — | 2026-08-11 |
| [research-2026-08-11-copywriting-craft.md](copywriting-studio/research-2026-08-11-copywriting-craft.md) | — | 2026-08-11 |
| [research-2026-08-11-copywriting-deliverables.md](copywriting-studio/research-2026-08-11-copywriting-deliverables.md) | 0202 0205-0206 0210-0211 0216 | 2026-08-11 |
| [creator-needs-positioning-2026-08-17.md](creator-needs-positioning-2026-08-17.md) | 0034 | 2026-08-17 |
| [menus-terminology-research-2026-08-17.md](menus-terminology-research-2026-08-17.md) | 0023 0033-0035 | 2026-08-17 |
| [repurposing-research-2026-08-17.md](repurposing-research-2026-08-17.md) | 0038 | 2026-08-17 |
| [studio-borrowing-research-2026-08-13-02.md](studio-borrowing-research-2026-08-13-02.md) | atlas docs/README | 2026-08-13 |
| [studio-borrowing-research-2026-08-13-03.md](studio-borrowing-research-2026-08-13-03.md) | atlas docs/README | 2026-08-13 |
| [studio-borrowing-research-2026-08-13-04.md](studio-borrowing-research-2026-08-13-04.md) | atlas docs/README | 2026-08-13 |
| [studio-borrowing-research-2026-08-13-05.md](studio-borrowing-research-2026-08-13-05.md) | atlas docs/README | 2026-08-13 |
| [studio-borrowing-research-2026-08-13-06.md](studio-borrowing-research-2026-08-13-06.md) | atlas docs/README | 2026-08-13 |
| [studio-borrowing-research-2026-08-13.md](studio-borrowing-research-2026-08-13.md) | atlas docs/README | 2026-08-13 |
| [studio-borrowing-research-2026-08-14-07.md](studio-borrowing-research-2026-08-14-07.md) | atlas docs/README | 2026-08-14 |
| [studio-borrowing-research-2026-08-14-08.md](studio-borrowing-research-2026-08-14-08.md) | atlas docs/README | 2026-08-14 |
| [studio-borrowing-research-2026-08-14-09.md](studio-borrowing-research-2026-08-14-09.md) | atlas docs/README | 2026-08-14 |
| [studio-borrowing-research-2026-08-14-10.md](studio-borrowing-research-2026-08-14-10.md) | atlas docs/README | 2026-08-14 |
| [studio-borrowing-research-2026-08-14-11.md](studio-borrowing-research-2026-08-14-11.md) | atlas docs/README | 2026-08-14 |
| [video-script-workflow-research-2026-08-17.md](video-script-workflow-research-2026-08-17.md) | 0036 | 2026-08-17 |
| [research-2026-09-25-unmapped-untapped.md](research-2026-09-25-unmapped-untapped.md) | T1 0236 0238 | 2026-09-25 |
| [research-2026-09-25-studio-lens.md](research-2026-09-25-studio-lens.md) | 0239 0238 | 2026-09-25 |
| [research-2026-09-25-journeys.md](research-2026-09-25-journeys.md) | 0237 0236 S-18 | 2026-09-25 |
| [rea-for-the-studio-2026-10-16.md](rea-for-the-studio-2026-10-16.md) | — | 2026-10-16 |
| [pencil-novelty-discovery-2026-10-16.md](pencil-novelty-discovery-2026-10-16.md) | 0252 | 2026-10-16 |

## Plan as evidence (34)

_A plan or a proposal. It is evidence of how a decision was reached, never the decision; the ADRs its row names carry that._

| File | Feeds | Date |
|---|---|---|
| [arabic-writing-tools-plan-2026-09-03.md](arabic-writing-tools-plan-2026-09-03.md) | 0163 0171 | 2026-09-03 |
| [bottom-shelf-candidates-2026-08-21.md](bottom-shelf-candidates-2026-08-21.md) | roadmap | 2026-08-21 |
| [cloud-handoff-recommendation-2026-09-03.md](cloud-handoff-recommendation-2026-09-03.md) | 0234 §A | 2026-09-03 |
| [01-pains-and-answers.md](copywriting-studio/01-pains-and-answers.md) | 0191 0193-0195 0202-0203 0211 | 2026-09-04 |
| [02-feature-map.md](copywriting-studio/02-feature-map.md) | 0191-0192 0195 0202 0208 0210-0211 | 2026-09-03 |
| [03-copy-deck-and-hand-off.md](copywriting-studio/03-copy-deck-and-hand-off.md) | 0213 | 2026-09-03 |
| [04-the-campaign.md](copywriting-studio/04-the-campaign.md) | 0158 0202 0205-0206 0211 | 2026-09-03 |
| [05-the-copywriter-studio.md](copywriting-studio/05-the-copywriter-studio.md) | C0-C8 | 2026-09-05 |
| [06-discovery-handoff.md](copywriting-studio/06-discovery-handoff.md) | — | 2026-09-06 |
| [07-atlas-sweep-for-copywriting.md](copywriting-studio/07-atlas-sweep-for-copywriting.md) | §A24 | 2026-09-06 |
| [INDEX.md](copywriting-studio/INDEX.md) | 0100 0154 0158-0159 0181 0191 0202 0220-0222 | 2026-09-03 |
| [feature-sweep-decisions-2026-08-21.md](feature-sweep-decisions-2026-08-21.md) | 0060 | 2026-08-21 |
| [mobile-ux-acceptance-criteria-2026-08-25.md](mobile-ux-acceptance-criteria-2026-08-25.md) | 0110 0150 | 2026-08-25 |
| [next-phase-prompts-2026-08-17.md](next-phase-prompts-2026-08-17.md) | 0109 | 2026-08-17 |
| [owner-feedback-2026-08-27.md](owner-feedback-2026-08-27.md) | 0024-0025 0041 0063 0132-0135 0138-0146 0148 | 2026-08-27 |
| [phase-launchers-2026-08-21.md](phase-launchers-2026-08-21.md) | 0082 | 2026-08-21 |
| [project-first-workspace-and-export-contract-proposal-2026-08-13.md](project-first-workspace-and-export-contract-proposal-2026-08-13.md) | 0023 | 2026-08-13 |
| [readers-link-brief-l-2-2026-09-23.md](readers-link-brief-l-2-2026-09-23.md) | 0235 | 2026-09-23 |
| [repurposing-link-model-2026-08-27.md](repurposing-link-model-2026-08-27.md) | 0149 | 2026-08-27 |
| [salvage.md](salvage.md) | 0008 | 2026-08-12 |
| [unbuilt-inventory-2026-08-29.md](unbuilt-inventory-2026-08-29.md) | roadmap | 2026-08-29 |
| [visual-identity-concepts-2026-08-27.md](visual-identity-concepts-2026-08-27.md) | 0221 | 2026-08-27 |
| [website-build-plan-2026-08-30.md](website-build-plan-2026-08-30.md) | 0151 | 2026-08-30 |
| [website-standard-content-2026-08-30.md](website-standard-content-2026-08-30.md) | 0151 | 2026-08-30 |
| [working-together-recommendation-2026-09-17.md](working-together-recommendation-2026-09-17.md) | 0234 §A | 2026-09-17 |
| [youtube-episode-coverage-map-2026-08-27.md](youtube-episode-coverage-map-2026-08-27.md) | 0144 | 2026-08-27 |
| [podcast-type-design-2026-09-25.md](podcast-type-design-2026-09-25.md) | 0238 L8 | 2026-09-25 |
| [podcast-first-release-2026-12-25.md](podcast-first-release-2026-12-25.md) | 0238 L8 | 2026-12-25 |
| [service-gaps-design-2026-09-25.md](service-gaps-design-2026-09-25.md) | 0240 G | 2026-09-25 |
| [phone-design-2026-09-26/phone-plan-brief.md](phone-design-2026-09-26/phone-plan-brief.md) | 0247 | 2026-09-26 |
| [phone-design-2026-09-26/phone-plan-A-the-page.md](phone-design-2026-09-26/phone-plan-A-the-page.md) | 0247 | 2026-09-26 |
| [phone-design-2026-09-26/phone-plan-B-the-project-views.md](phone-design-2026-09-26/phone-plan-B-the-project-views.md) | 0247 | 2026-09-26 |
| [phone-design-2026-09-26/phone-plan-C-the-frame.md](phone-design-2026-09-26/phone-plan-C-the-frame.md) | 0247 | 2026-09-26 |
| [phone-design-2026-09-26/phone-keyboard-findings.md](phone-design-2026-09-26/phone-keyboard-findings.md) | 0247 | 2026-09-26 |

## Archive (10)

_Text that left a live record verbatim when that record passed its byte budget (ADR 0221 rule 4)._

| File | Feeds | Date |
|---|---|---|
| [feature-register-preface-2026-08.md](feature-register-preface-2026-08.md) | 0221 | 2026-08 |
| [log-2026-08.md](log-2026-08.md) | 0221 | 2026-08 |
| [log-2026-09.md](log-2026-09.md) | 0221 | 2026-09 |
| [log-2026-10.md](log-2026-10.md) | 0221 | 2026-10 |
| [log-2026-12.md](log-2026-12.md) | 0221 | 2026-12 |
| [now-archive-2026-08.md](now-archive-2026-08.md) | 0109 0154 | 2026-08 |
| [now-archive-2026-09.md](now-archive-2026-09.md) | 0220-0221 | 2026-09 |
| [open-questions-archive-2026-09.md](open-questions-archive-2026-09.md) | 0156 0168-0169 0181 0188-0189 0202 | 2026-09 |
| [research-index-archive-2026-09.md](research-index-archive-2026-09.md) | 0221 0236 | 2026-09 |
| [roadmap-archive-2026-08.md](roadmap-archive-2026-08.md) | 0109 | 2026-08 |
| [roadmap-archive-2026-09.md](roadmap-archive-2026-09.md) | 0179 0202 0220 | 2026-09 |

## Other (5)

_Catalogs and working notes that belong to no run._

| File | Feeds | Date |
|---|---|---|
| [ai-writing-signs.md](ai-writing-signs.md) | 0027 0034 0150-0151 0172 0222 | 2026-08-29 |
| [browser-harness-blindness.md](browser-harness-blindness.md) | HANDOFF | 2026-09-03 |
| [blindspots-2026-10-09.md](blindspots-2026-10-09.md) | LOG | 2026-10-09 |
| [runbook-restore-2026-10-16.md](runbook-restore-2026-10-16.md) | 0240 G-4 | 2026-10-16 |
| [runbook-reader-link-breach-2026-10-16.md](runbook-reader-link-breach-2026-10-16.md) | 0235 L-4 | 2026-10-16 |
