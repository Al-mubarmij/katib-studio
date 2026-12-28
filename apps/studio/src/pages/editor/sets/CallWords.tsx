import { Bidi } from '@katib/ui'
import type { SetRow } from './useSet'

/** What a row says of a joke it calls back to, and where that one is. */
export const CallWords = ({ call: { name, told } }: { call: SetRow['calls'][number] }) => (
  <>
    Calls back to <Bidi>{name}</Bidi>
    {told === 'later' ? ', told later' : told === 'absent' ? ', not in this set' : ''}
  </>
)
