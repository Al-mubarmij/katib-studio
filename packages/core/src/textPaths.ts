/** Katib core: where a text of a page is kept, as the names of its fields, and `{ id }` for the one of a
 *  list with that id. What finds words on a page (`projectPlaces.ts`) and what holds words until a day
 *  (`lastDay.ts`) both read a page by them. Pure. */
export type Path = readonly (string | { id: string })[]

const isOne = (value: unknown): value is { id: string } => typeof value === 'object' && value !== null && typeof (value as { id?: unknown }).id === 'string'
export const isPath = (value: unknown): value is Path => Array.isArray(value) && value.length > 0 && value.every((part) => typeof part === 'string' || isOne(part))

export const step = (held: unknown, key: Path[number]): unknown =>
  typeof key === 'string' ? (held as Record<string, unknown> | undefined)?.[key] : (held as readonly { id: string }[] | undefined)?.find?.(({ id }) => id === key.id)

export const textAt = (held: unknown, path: Path): string | undefined => {
  const found = path.reduce(step, held)
  return typeof found === 'string' ? found : undefined
}

/** The same with other words at that path, and everything beside them as it was. */
export function withText<T>(held: T, [key, ...rest]: Path, text: string): T {
  if (key === undefined) return text as T
  if (typeof key !== 'string') return (held as readonly { id: string }[]).map((one) => (one.id === key.id ? withText(one, rest, text) : one)) as T
  return { ...held, [key]: withText((held as Record<string, unknown>)[key], rest, text) } as T
}

/** One path from another, whatever holds them. */
export const pathKey = (path: Path): string => path.map((part) => (typeof part === 'string' ? part : part.id)).join('.')
