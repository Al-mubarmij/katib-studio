/** One message to the 1,480 people who left a number, on the first Tuesday, at half past nine. */
import { part, type TutorialPage } from './shape'

const message = { format: 'format.phone-message', folder: 'phone', out: true, day: 2, hour: '09:30', idea: 'a', goesTo: 'rawa.example/r', state: 'final' } as const

export const PHONE_PAGES: readonly TutorialPage[] = [
  {
    ...message,
    id: 'phone-ar',
    title: 'رسالة الثلاثاء',
    language: 'ar',
    pair: 'phone-en',
    parts: [part('text', 'wording', 'النص', 'روا: اطلب قبل 12 ظهرًا ونحمّص قهوتك غدًا rawa.example/r للإيقاف أرسل 0')],
  },
  {
    ...message,
    id: 'phone-en',
    title: 'Tuesday’s message',
    language: 'en',
    parts: [part('text', 'wording', 'Wording', 'Rawa: order by 12 noon and we roast your coffee tomorrow. rawa.example/r To stop: reply STOP')],
  },
]
