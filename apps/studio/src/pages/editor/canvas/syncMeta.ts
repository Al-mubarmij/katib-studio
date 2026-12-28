/**
 * The transaction meta that says "the studio knows this change already": one it handed in, or a
 * step of its own it is taking back or putting forward. The editor does not push such a change
 * back at the studio. See `useProseCanvas.ts`.
 */
export const SYNC_META = 'katib.canvasSync'
