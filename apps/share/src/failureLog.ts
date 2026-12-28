/**
 * One line in Workers Logs for a failure the server otherwise swallows (G-3; ADR 0240 §2): an
 * email that did not go, a project's object that could not be reached, a history snapshot that
 * could not be written. `wrangler.jsonc`'s `observability` keeps these lines for 7 days.
 *
 * A line carries only where it failed, the project's id when there is one, and the error's
 * name and code (Email Service's `E_SENDER_NOT_VERIFIED`, `E_RATE_LIMIT_EXCEEDED`, `email.ts`).
 * Never the error's message: Email Service's and D1's messages can hold an address or a
 * writer's words, and the privacy page promises neither is kept anywhere else. A name or a
 * code that is not a short plain word is written as `other`, so an address can never get in
 * through either.
 *
 * Better Auth writes its own log lines, with the error it caught as it is, message and all
 * ("Failed to run background task:" and the sign-in code email's error, seen in
 * `accounts.test.ts`). `logBetterAuth` is its `logger.log` (`auth.ts`): Better Auth's own
 * words, and each error it passes reduced the same way.
 */

/** Where a failure was swallowed; one word per place. */
export type FailurePlace =
  | 'sharing-email'
  | 'comment-email'
  // C9-7: the email Remind sends.
  | 'reminder-email'
  | 'sign-in-code-email'
  | 'history-snapshot'
  // G-2: the history merge's deletions, tried again at the next history write.
  | 'history-merge'
  | 'project-purge'
  // C9-4: the versions or files of a material deleted for good, tried again by the alarm.
  | 'delete-for-good'
  | 'project-access'
  // ACCT-1: a project the account export could not read from its object.
  | 'account-export'
  // The deep `/health`'s four checks (`healthRoutes.ts`), each by its part.
  | 'health-d1'
  | 'health-object'
  | 'health-history'
  | 'health-pages'
  // G-4: the copy of R2 (`backupCopy.ts`): a copy that could not be written or read, a key the
  // first bucket had lost and the copy gave back, the daily purge of the copies, and a restore.
  | 'history-copy'
  | 'files-copy'
  | 'history-from-copy'
  | 'files-from-copy'
  | 'copy-purge'
  | 'project-restore'

/** An error, reduced to what a log line may hold. */
export interface ErrorParts {
  name: string
  code: string | null
}

/** What a log line holds, and nothing else. */
export interface FailureLine extends ErrorParts {
  failure: FailurePlace
  projectId: string | null
}

const PLAIN_WORD = /^[A-Za-z0-9_.:-]{1,64}$/

function plainWord(value: unknown): string | null {
  if (typeof value !== 'string' && typeof value !== 'number') return null
  const text = String(value)
  return PLAIN_WORD.test(text) ? text : 'other'
}

/** The error's name and code, or `other` for either when it is not a short plain word. */
export function errorParts(error: unknown): ErrorParts {
  const name = error instanceof Error ? plainWord(error.name) : typeof error
  const code = typeof error === 'object' && error !== null && 'code' in error ? plainWord((error as { code: unknown }).code) : null
  return { name: name ?? 'other', code }
}

/** The line for one failure, without the error's message. */
export function failureLine(failure: FailurePlace, error: unknown, projectId: string | null = null): FailureLine {
  return { failure, projectId: projectId !== null ? plainWord(projectId) : null, ...errorParts(error) }
}

export function logFailure(failure: FailurePlace, error: unknown, projectId: string | null = null): void {
  console.error(failureLine(failure, error, projectId))
}

/** One line for each send of a batch that failed (`Promise.allSettled`'s answer). */
export function logRejections(failure: FailurePlace, results: readonly PromiseSettledResult<unknown>[], projectId: string | null = null): void {
  for (const result of results) if (result.status === 'rejected') logFailure(failure, result.reason, projectId)
}

/**
 * Better Auth's `logger.log`: its message, which is its own words, and each error among the
 * rest reduced to its name and code. Anything else it passes (an object, a string) is left out,
 * since it can hold an address.
 */
export function logBetterAuth(level: 'debug' | 'info' | 'warn' | 'error', message: string, ...args: unknown[]): void {
  const line = { betterAuth: message, errors: args.filter((arg) => arg instanceof Error).map(errorParts) }
  if (level === 'error') console.error(line)
  else if (level === 'warn') console.warn(line)
  else console.log(line)
}
