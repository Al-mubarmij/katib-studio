/**
 * CHOOSE A DAY… (ADR 0262 point 7): the device's own date picker for one note, wherever it was asked for.
 * The day is the note's as soon as it is picked, and the notice puts it back.
 *
 * Precedent: `reference/patterns/a-day-on-a-note.md`.
 */
import { useState } from 'react'
import { DayPrompt } from '../calendar/DayField'
import { useNoteMonth } from './useNoteMonth'

export interface ChooseDayProps {
  id: string
  at: { x: number; y: number }
  onDone: () => void
}

export default function ChooseDay({ id, at, onDone }: ChooseDayProps) {
  const month = useNoteMonth()
  const post = month.posts.find((one) => one.id === id)
  // Several days tried in the picker are one move.
  const [was] = useState(post?.day ?? null)
  return post ? <DayPrompt at={at} label={`Day of “${post.title}”`} value={post.day} onPick={(to) => month.move(id, to, { from: was })} onDone={onDone} /> : null
}
