/** What parts that join every type's draw on the page, beside what the type's own do there (`TypeParts.page`). */
import type { TypeParts } from '../typeParts'

export const bothOnPage = (parts: TypeParts | null, more: NonNullable<TypeParts['page']>): NonNullable<TypeParts['page']> => (read) => {
  const own = parts?.page?.(read)
  const mine = more(read)
  if (!own || !mine) return own ?? mine
  return { ...own, key: `${own.key}|${mine.key}`, draw: (state) => [...(own.draw?.(state) ?? []), ...(mine.draw?.(state) ?? [])] }
}
