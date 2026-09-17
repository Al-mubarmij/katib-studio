/**
 * A guest's arrival (T1-3b, ADR 0235 §5): one labelled name field, one button, and
 * nothing remembered — the link itself is the whole permission, so there is nothing
 * here to sign in to. T1-4 finalises the words; these are deliberately few
 * (`ai-writing-signs.md`: say the one thing, once, plainly).
 *
 * Precedent: Google Docs' and Excalidraw's own open-by-link arrival screen — a name
 * field and one button, nothing else — cited in
 * `research/a-link-that-lets-a-guest-work.md`.
 */
import { useId, useState, type FormEvent } from 'react'

export function GuestArrival({ onContinue }: { onContinue: (name: string) => void }) {
  const [name, setName] = useState('')
  const fieldId = useId()

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    onContinue(name.trim())
  }

  return (
    <form className="cowriting-guest-arrival" onSubmit={submit}>
      <h1>Write together</h1>
      <label htmlFor={fieldId}>Your name</label>
      <input
        id={fieldId}
        type="text"
        value={name}
        autoComplete="off"
        onChange={(event) => setName(event.target.value)}
      />
      <button type="submit">Continue</button>
    </form>
  )
}
