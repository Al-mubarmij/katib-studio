/** A picture pasted on a post's page goes where the caret is (ADR 0258 point 4): on its slide or its story, or
 *  on the post. Words are pasted as they always are. */
import { pictureCopied } from '../pictures/drop'
import type { TypeOnPage, TypeParts } from '../typeParts'
import { pictureOfFrame, placeAt } from './postPictures'

export function withPaste({ document: post, acts, canChange, change }: Parameters<NonNullable<TypeParts['page']>>[0], page: TypeOnPage | null): TypeOnPage | null {
  if (!canChange || !pictureOfFrame(post)) return page
  return {
    key: 'post',
    ...page,
    input: (view, event) => {
      const file = event.type === 'paste' ? pictureCopied((event as ClipboardEvent).clipboardData) : null
      const on = file && placeAt(post, acts.caret()?.sectionId)
      if (!file || on === null) return page?.input?.(view, event) ?? false
      void import('../pictures/putPicture').then(({ putFile }) => putFile(acts.studio(), post, change, on, file))
      return true
    },
  }
}
