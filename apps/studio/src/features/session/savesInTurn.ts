/**
 * CHANGES TO DOCUMENTS THAT ARE NOT OPEN, saved one document at a time, in the order asked.
 *
 * Each save reads the document, changes it and reads the library again, so a letter typed in a
 * field about it can come before the letter ahead of it is saved. Two saves at once would each
 * start from the same words, and the second would take the first's away. What is asked of a
 * document while another save runs goes into one next save of it: a sentence is two or three saves
 * and not one for each letter, and little is still on its way when the window closes.
 */
type Edit<T> = (doc: T) => T

export function savesInTurn<T>(save: (id: string, edit: Edit<T>) => Promise<boolean>) {
  const waiting = new Map<string, { edit: Edit<T>; settled: (done: boolean) => void }[]>()
  let running = false

  const run = async () => {
    running = true
    for (let next = waiting.entries().next(); !next.done; next = waiting.entries().next()) {
      const [id, asked] = next.value
      waiting.delete(id)
      const done = await save(id, (doc) => asked.reduce((cur, { edit }) => edit(cur), doc)).catch(() => false)
      for (const { settled } of asked) settled(done)
    }
    running = false
  }

  /** Answers when the change is saved, or could not be. */
  return (id: string, edit: Edit<T>): Promise<boolean> =>
    new Promise((settled) => {
      waiting.set(id, [...(waiting.get(id) ?? []), { edit, settled }])
      if (!running) void run()
    })
}
