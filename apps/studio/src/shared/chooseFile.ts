/**
 * The computer's own file dialog, for one file: GOV.UK's "Choose file", one file per act
 * (`reference/patterns/attaching-a-file.md`). Resolves with the file, or `null` when the
 * dialog is dismissed.
 *
 * Call it inside the press that asks for it: a browser opens its file dialog only for a
 * person's own act. The input is made, used once and removed, the idiom `ktbArchive.ts`'s
 * `readViaFileInput` already uses; the `cancel` event, where a browser sends one, removes
 * it when nothing is chosen too.
 */
export function chooseFile(): Promise<File | null> {
  return new Promise((resolve) => {
    const input = document.createElement('input')
    input.type = 'file'
    input.style.display = 'none'
    const done = (file: File | null): void => {
      input.remove()
      resolve(file)
    }
    input.addEventListener('change', () => done(input.files?.[0] ?? null))
    input.addEventListener('cancel', () => done(null))
    document.body.appendChild(input)
    input.click()
  })
}
