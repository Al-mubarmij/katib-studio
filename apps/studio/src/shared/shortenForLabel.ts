import { cutAtWord } from '@katib/core'

/** Fit a title into a menu label without letting it run off the menu: 24 letters, and it trails off. */
export const shortenForLabel = (text: string): string => cutAtWord(text, 24)
