/**
 * Everything a `console` spy was called with, as one string, for the tests that prove a log
 * line holds no address or writer's words (G-3, ADR 0240 §2). An `Error`'s message is not an
 * own enumerable property, so plain `JSON.stringify` would drop it and hide a leak; here it is
 * written out with the error's name and every other property.
 */
export function loggedText(calls: readonly unknown[][]): string {
  return JSON.stringify(calls, (_key, value: unknown) =>
    value instanceof Error ? { ...value, name: value.name, message: value.message, stack: undefined } : value,
  )
}
