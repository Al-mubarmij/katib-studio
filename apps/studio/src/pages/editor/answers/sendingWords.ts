/** What Send a page… says where a page cannot be sent, whoever makes it. */
import { isolateAuto } from '@katib/core'

export const TOO_LONG = 'These are too long to send together. Send fewer at once.'
/** The picture of a post, by the post's name. */
export const notRead = (title: string) => `The picture in “${isolateAuto(title.trim() || 'Untitled')}” could not be read.`
export const NOTHING_LEFT = 'There is nothing left to send on this page.'
