/** A field whose words are kept once they are all written: on Return, on leaving it, and as the window is
 *  hidden. Each way a fact was said is kept, and half a word is none of them. */
import { useEffect, useRef, useState } from 'react'

export function useHeldText(value: string, keep: (text: string) => void) {
  const [typed, setTyped] = useState<string | null>(null)
  const now = useRef({ typed, value, keep })
  useEffect(() => {
    now.current = { typed, value, keep }
  })
  const [settle] = useState(() => () => {
    const { typed: words, value: was, keep: give } = now.current
    now.current.typed = null
    if (words !== null && words !== was) give(words)
    setTyped(null)
  })
  useEffect(() => {
    const onHide = () => document.visibilityState === 'hidden' && settle()
    document.addEventListener('visibilitychange', onHide)
    return () => {
      document.removeEventListener('visibilitychange', onHide)
      settle()
    }
  }, [settle])
  return {
    value: typed ?? value,
    type: (text: string) => {
      now.current.typed = text
      setTyped(text)
    },
    settle,
  }
}
