/** The word a page takes once it has gone to its readers (`Format.goesOut`, ADR 0259 point 8). Mailchimp calls
 *  a campaign that went Sent; Meta's button for an ad is Publish, and a post here is Published. */
export const SENT = { id: 'sent', label: 'Sent' } as const
export const PUBLISHED = { id: 'published', label: 'Published' } as const
