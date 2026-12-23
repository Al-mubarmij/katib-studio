/**
 * The address of a shared project. Alone in this file because the editor needs it at the start, for
 * "Copy link" on a comment, and the client that calls the server (`sharingClient.ts`) is fetched
 * only when something is shared (ADR 0129).
 */

/** The project's link, as the invitation email and "Copy link" give it. */
export function projectLink(projectId: string): string {
  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://app.katibstudio.com'
  return `${origin}/?project=${encodeURIComponent(projectId)}`
}
