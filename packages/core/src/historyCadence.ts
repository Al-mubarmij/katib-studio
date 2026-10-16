/**
 * How often a project that saves as it changes keeps a version in its history.
 *
 * `HISTORY_EVERY_MS` is the longest a run of changes goes without one. A writer's own project on
 * a phone, which saves itself (ADR 0247 point 7), keeps a version once a change has stood this
 * long, and again when the writer leaves. A shared project's server (ADR 0236 §4; S-3,
 * `apps/share/src/projectRoom.ts`) follows Notion's published rule, which the version history
 * record follows (`reference/patterns/version-history-in-a-document.md`, step 3, ADR 0236
 * S-14): a version "every 10 minutes as you actively edit", and another `HISTORY_QUIET_MS`
 * after the last edit ("Two minutes after you've made your last edit on a page, we will record
 * another version"). A Save the writer presses keeps a version every time (ADR 0011).
 *
 * A module of its own with nothing imported, so the project server and the studio's start
 * each take the figure without anything beside it (`sharedProject/history.ts` and
 * `version.ts` pass it on).
 */
export const HISTORY_EVERY_MS = 10 * 60 * 1000

/** How long after a shared project's last change its server keeps a version (Notion's rule). */
export const HISTORY_QUIET_MS = 2 * 60 * 1000
