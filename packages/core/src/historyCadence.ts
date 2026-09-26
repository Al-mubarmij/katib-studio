/**
 * How often a project that saves as it changes keeps a version in its history: once a change
 * has stood this long, and again when the writer leaves. One figure for both such projects:
 * the shared project, whose server writes its history snapshot on it (ADR 0236 §4; S-3,
 * `apps/share/src/projectRoom.ts`), and a writer's own project on a phone, which saves itself
 * (ADR 0247 point 7). A Save the writer presses keeps a version every time (ADR 0011).
 *
 * A module of its own with nothing imported, so the project server and the studio's start
 * each take the figure without anything beside it (`sharedProject/history.ts` and
 * `version.ts` pass it on).
 */
export const HISTORY_EVERY_MS = 10 * 60 * 1000
