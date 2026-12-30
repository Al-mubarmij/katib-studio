/** The Brief as Noura left it, by the ids of `CAMPAIGN_BRIEF_PROFILE`, and what the project itself is set to. */

export const BRIEF: Readonly<Record<string, string>> = {
  objective: 'acquire',
  'key-message': 'We roast your coffee after you order it.\nما نحمّص قهوتك إلا إذا طلبتها.',
  audience: `The buyer with a coffee machine at home who is tired of supermarket coffee. In Riyadh, Arabic or English first, knows what an espresso is.

SETTLED by Lina. Her first email said women 25 to 40, new to good coffee; Tareq said the one with the machine. She listened to his voice note again.`,
  'call-to-action': 'Order a box, before Tuesday noon.',
  'tone-of-voice': 'Dry, exact, a little amused at itself. It says the day and the hour where others say “fresh”. In Arabic: plain written Arabic on the page and in the emails, the way people in Riyadh talk under a post. Hala speaks as Hala speaks.',
  mandatories: ['شامل التوصيل والضريبة', 'delivery and tax included', 'في الرياض', 'in Riyadh', 'للإيقاف أرسل 0', 'To stop: reply STOP'].join('\n'),
  'must-not-say': ['طازج', 'طازة', 'fresh', 'فاخرة', 'premium', 'أفضل قهوة', 'the best coffee', 'أرخص من الكافيه', 'cheaper than a café'].join('\n'),
  'reader-awareness': 'problem-aware',
  'market-sophistication': 'new-mechanism',
  'last-result': '«اشترك الآن ووفّر» had the most clicks last year in Jordan, 3.1 in 100, and each subscriber cost 6.40 dinars. «خلصت قهوتك؟» had 1.9 and cost 3.80. Clicks are not subscribers.',
  'read-back': `Rawa opens in Riyadh on a Sunday, and nobody there knows the name. The one thing to say is that the coffee is roasted after it is ordered: it is true, no other roaster in the city says it, and it explains the wait.

A page, five emails to 2,300 people, one message by phone, search and picture ads, a month on three accounts, forty small texts and a name for the first box. In Arabic and in English, each written for its own reader.

Not in it: that it is cheap, that it is luxurious, that anybody is passionate.`,
}

/** Who said yes to the read-back, and when. */
export const READ_BACK_BY = { by: 'Lina', day: -32 } as const

/** The lines of Must say that are owed by other kinds of piece than the pages (`metadata.owed`). */
export const OWED: Readonly<Record<string, readonly string[]>> = {
  'للإيقاف أرسل 0': ['messages'],
  'To stop: reply STOP': ['messages'],
}

export const PROJECT = {
  title: 'Rawa opens in Riyadh',
  type: 'project.campaign',
  /** `PROJECT_LANGUAGE_CHOICES`: both, and neither is the original. */
  language: 'ar en',
  timeZone: 'Asia/Riyadh',
  weekStarts: 0,
  /** What a mailer fills in, an example of it, and what stands where a name is missing. */
  fields: {
    '{الاسم}': { example: 'نورة', missing: 'بك' },
    '{name}': { example: 'Faisal', missing: 'there' },
  },
  senders: { email: 'لينا من روا', sms: 'RAWA' },
} as const

/** The page it opens on. */
export const OPENS_ON = 'message-en'
