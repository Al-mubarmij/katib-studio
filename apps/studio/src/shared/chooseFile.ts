/**
 * The computer's own file dialog, for one file: GOV.UK's "Choose file", one file per act
 * (`reference/patterns/attaching-a-file.md`). Resolves with the file, or `null` when the
 * dialog is dismissed. `chooseFiles` takes as many as are chosen, where each is a thing of its own.
 *
 * Call it inside the press that asks for it: a browser opens its file dialog only for a
 * person's own act. The input is made, used once and removed, the idiom `ktbArchive.ts`'s
 * `readViaFileInput` already uses; the `cancel` event, where a browser sends one, removes
 * it when nothing is chosen too.
 *
 * `accept` narrows the dialog to the file types the caller can actually use, the same
 * attribute an `<input type="file">` carries (a Brief filled from a file, ADR 0247 P3E). Omitted,
 * the dialog offers everything.
 */
export const chooseFile = (accept?: string): Promise<File | null> => chooseFiles(accept, false).then(([file]) => file ?? null)

export function chooseFiles(accept?: string, multiple = true): Promise<File[]> {
  return new Promise((resolve) => {
    const input = document.createElement('input')
    input.type = 'file'
    input.multiple = multiple
    if (accept) input.accept = accept
    input.style.display = 'none'
    const done = (): void => {
      input.remove()
      resolve([...(input.files ?? [])])
    }
    input.addEventListener('change', done)
    input.addEventListener('cancel', done)
    document.body.appendChild(input)
    input.click()
  })
}

/** The files a brief can be filled from, on the desk and on a phone (ADR 0182). */
export const BRIEF_FILES =
  '.txt,.md,.markdown,.docx,text/plain,text/markdown,application/vnd.openxmlformats-officedocument.wordprocessingml.document'
