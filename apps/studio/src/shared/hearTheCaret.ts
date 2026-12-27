/** Has the open page read the browser's selection now, as it does when the browser says it has changed:
 *  asked before anything redraws the page from outside (`canvas/caretBack.ts`). */
export const hearTheCaret = (): boolean => typeof document === 'undefined' || document.dispatchEvent(new Event('selectionchange'))
