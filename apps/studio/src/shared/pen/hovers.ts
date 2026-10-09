/**
 * WHAT HOVERS (ADR 0252 point 4, PEN-2).
 *
 * A mouse hovers. So does a Pencil held over the glass of an iPad that senses it: Safari
 * sends pointer events of type `pen` with no button down, and shows hover states (WebKit,
 * "WebKit Features in Safari 16.1", "Hover on iPadOS with Apple Pencil";
 * `WKMouseInteraction.mm`). A pen touching the glass is a touch: WebKit gives its events a
 * button down (`PointerEvent.h`, `buttonsForType`). A finger never hovers.
 *
 * The one test every hover in the studio asks, so a pen is sorted the same way everywhere.
 */
export const hovers = (event: { pointerType: string; buttons: number }): boolean =>
  event.pointerType === 'mouse' || (event.pointerType === 'pen' && event.buttons === 0)
