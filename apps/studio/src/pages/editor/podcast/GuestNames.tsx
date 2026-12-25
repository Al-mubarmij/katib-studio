import { Bidi } from '@katib/ui'
import type { Guest } from './guest'

/** The guests of an episode in a line, each name in its own direction. */
export function GuestNames({ guests }: { guests: readonly Guest[] }) {
  return guests.map(({ id, name }, at) => (
    <span key={id}>
      {at > 0 ? ', ' : null}
      <Bidi>{name}</Bidi>
    </span>
  ))
}
