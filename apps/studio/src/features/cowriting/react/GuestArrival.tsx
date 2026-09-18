/**
 * A guest's arrival (T1-3b/T1-4, ADR 0235 §5): one labelled name field, one button, and
 * nothing remembered — the link itself is the whole permission, so there is nothing
 * here to sign in to. The words are deliberately few (`ai-writing-signs.md`: say the
 * one thing, once, plainly) and are decided (ADR 0235, T1-4 brief): the heading, the
 * field label, the button, and one line stating what this page does and does not keep.
 *
 * THE LOOK (T1-4) is `SmallScreenGate`'s own whole-screen, centred form, transcribed in
 * `cowriting.css` — the studio's `--w-*` tokens and type, no colour of its own. Chosen
 * because it is already the studio's one precedent for "this page IS the whole screen,
 * nothing else is chrome" (which is exactly what a guest's arrival is), and because
 * `editor.css`'s `.ed-input`/`.ed-control` are never loaded in this isolated tree
 * (`guestIsolation.test.ts`) — reusing tokens directly, the way `SmallScreenGate`'s own
 * CSS already does for its button, is the only real reuse available here.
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
      <h1 className="w-page-title">Write together</h1>
      <label className="w-label" htmlFor={fieldId}>
        Your name
      </label>
      <input
        id={fieldId}
        className="cowriting-guest-input"
        type="text"
        value={name}
        autoComplete="off"
        onChange={(event) => setName(event.target.value)}
      />
      <button type="submit" className="cowriting-guest-button">
        Continue
      </button>
      <p className="w-note cowriting-guest-note">
        You will write on someone else's page. Nothing is kept on this device.
      </p>
    </form>
  )
}
