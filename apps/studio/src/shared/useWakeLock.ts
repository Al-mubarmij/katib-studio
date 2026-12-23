import { useEffect } from 'react'

/**
 * The screen stays awake while this is drawn: a phone's prompter (ADR 0247), and a rehearsal on
 * the desk (ADR 0257 VD-8). A lock goes when the page is hidden, so it is taken again when the
 * page shows (MDN, Screen Wake Lock API, "Performance considerations": "re-acquire screen wake
 * lock if necessary when document becomes active (listen for visibilitychange event)"). A
 * browser that refuses it (power saving, an iPhone app on the Home Screen before iOS 18.4)
 * leaves the screen to its own timeout.
 */
export function useWakeLock(): void {
  useEffect(() => {
    if (!('wakeLock' in navigator)) return
    let lock: WakeLockSentinel | null = null
    let live = true
    const take = () => {
      if (document.visibilityState !== 'visible' || (lock !== null && !lock.released)) return
      navigator.wakeLock.request('screen').then(
        (taken) => {
          if (live) lock = taken
          else void taken.release()
        },
        () => undefined,
      )
    }
    take()
    document.addEventListener('visibilitychange', take)
    return () => {
      live = false
      document.removeEventListener('visibilitychange', take)
      void lock?.release()
    }
  }, [])
}
