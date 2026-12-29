import type { HelpPage } from './helpPage'

/** The Campaign's page of Help (ADR 0258), listed while a Campaign is in the studio. */
export const CALENDAR_HELP: HelpPage = {
  id: 'calendar',
  title: 'A campaign’s posts',
  summary: 'The posts for Instagram, X, TikTok and Snapchat, each on the day it goes out.',
  section: 'The pipeline',
  keywords: ['campaign', 'calendar', 'post', 'social', 'month', 'instagram', 'carousel', 'slide', 'designer', 'meaning', 'reel', 'film', 'shot', 'seconds', 'spoken', 'teleprompter', 'story', 'stories', 'tiktok', 'snapchat', 'spotlight', 'thread', 'caption', 'pillar', 'idea', 'schedule', 'csv', 'preview', 'feed', 'copy', 'hashtags', 'characters', 'alt text', 'publish', 'published', 'link', 'update', 'approve', 'approved', 'client', 'answer', 'picture', 'photo', 'image', 'cover', 'creator', 'influencer', 'disclosure', 'code'],
  blocks: [
    {
      kind: 'para',
      text: 'Calendar stands in the project tree, after Documents. It is your plan: the studio posts nothing for you. Click a post to see its facts and its words in the Inspector, and double-click it to open it.',
      phone: 'Calendar is on the campaign’s screen, after Documents. It is your plan: the studio posts nothing for you. Tap a day to list its posts, and a post to open it. Its facts are in Properties.',
    },
    {
      kind: 'facts',
      items: [
        {
          term: 'New post',
          note: 'Press + on a day, or Post at the top for one with no day yet, and choose where it goes.',
          phone: { note: 'Tap the day, then +, and choose where it goes.' },
        },
        {
          term: 'Start post',
          note: 'In the Message, put the cursor in a pillar and press Start post in the Inspector. The post opens empty, with the pillar as its idea.',
          phone: { note: 'In the Message, open a pillar’s own menu and tap Start post. The post opens empty, with the pillar as its idea.' },
        },
        {
          term: 'Same idea',
          note: 'Every post that carries a pillar, side by side, each as its platform shows it, and the other pages that carry it by name. Press it in the Inspector of a post or of the pillar.',
          phone: { note: 'Every post that carries a pillar, each as its platform shows it, and the other pages that carry it by name. Tap it in the post’s More or the pillar’s own menu.' },
        },
        {
          term: 'Feed',
          note: 'At the top of the Calendar, Month turns to Feed: the posts of the month one under another, whole, in the order they go out.',
        },
        {
          term: 'Move',
          note: 'Drag a post to another day, or down to No day yet. With the keyboard, the arrow keys go from day to day and post to post, Alt and an arrow moves the post, and Return opens it. Undo puts it back.',
          phone: { note: 'Hold a post and carry it to a day, or let go and tap Move to….' },
        },
        {
          term: 'Note',
          note: 'A few words on a day, such as the day you open. Press + on the day, then Add note.',
          phone: { note: 'A few words on a day, such as the day you open. Tap the day, then More, then Add note.' },
        },
        {
          term: 'Slides',
          note: 'A carousel is written slide by slide. Press Return twice for the next slide, and Shift and Return to break a line. Make the word that should be big bold. To move a slide, drag its number, or drag it in the row under the picture.',
          phone: { note: 'A carousel is written slide by slide. Press Return twice for the next slide. Make the word that should be big bold. To move a slide, hold it in the row under the picture in Preview and carry it, or drag it in the Outline.' },
        },
        {
          term: 'For the designer',
          note: 'With a slide selected, the Inspector has Meaning, what the words say for a person who cannot read them, and Notes. Hand off puts both on a sheet with the slides in order, as a page and as a Word file. The caption is not on it.',
          phone: { note: 'With the cursor in a slide, Properties has Meaning, what the words say for a person who cannot read them, and Notes. Hand off puts both on a sheet with the slides in order, as a page and as a Word file. The caption is not on it.' },
        },
        {
          term: 'Films',
          note: 'A reel, a TikTok or a Spotlight is a table with a shot to a row: when it starts, what is seen, the words on screen, and what is said. Tab goes to the next column and Return to the next shot. Press a shot’s time to type its seconds, and the shots after it start later. To move a shot, drag its time, or choose Move “Shot 2” up in Insert.',
          phone: { note: 'A reel, a TikTok or a Spotlight is written shot by shot: what is seen, the words on screen, and what is said. Properties has the shot’s seconds, and the shots after it start later. To move a shot, drag it in the Outline.' },
        },
        {
          term: 'Said aloud',
          note: 'In the Inspector, about how long the words of a shot take to say, at your speaking pace, with Said by for whoever says them. Read › Teleprompter runs the words to say and nothing else.',
          phone: { note: 'In Properties, about how long the words of a shot take to say, at your speaking pace, with Said by for whoever says them.' },
        },
        {
          term: 'Stories',
          note: 'The same table with a story to a row. It has no seconds, and To tap is what the person watching presses: the link, the question or the poll.',
        },
        {
          term: 'Films to shoot',
          note: 'Hand off puts every film and story on a page of its own for the person who films, as films.html and in Word, with the words to say in large letters.',
        },
        {
          term: 'The feed',
          note: 'Beside an open post, the post as its feed shows it, the caption cut short with more to open it. Preview hides the feed and shows it again.',
          phone: { note: 'In a post, tap More, then View options, then Preview, to see the post as its feed shows it, the caption cut short with more to open it.' },
        },
        {
          term: 'Picture',
          note: 'Press Choose… in the Inspector for one that is in Materials or a file, drop it on the feed, or paste it while you are in the post. A slide and a story each have their own, and a film has its cover. A file goes into Materials too, and Remove leaves it there. With no picture the feed shows the words.',
          phone: { note: 'In Properties, tap Picture, then choose one that is in Materials or a file. A slide and a story each have their own, and a film has its cover. A file goes into Materials too, and Remove picture leaves it there. With no picture the feed shows the words.' },
        },
        {
          term: 'Counts',
          note: 'In the Inspector, each part of the post against the limit its platform publishes. X counts an emoji as two characters and a link as 23.',
          phone: { note: 'In Properties, each part of the post against the limit its platform publishes. X counts an emoji as two characters and a link as 23.' },
        },
        {
          term: 'Copy caption',
          note: 'Under the counts. It copies the whole caption with its line breaks, ready to paste. A thread has Copy post for each of its posts.',
        },
        {
          term: 'Stage',
          note: 'Draft, In review, Approved, Queued, Published or On hold. Nothing waits for one. Approve on a post, pressed by somebody in the project or by a client on a link, sets it to Approved, and Request a change to In review.',
        },
        {
          term: 'Profile',
          note: 'The bios of your accounts, one to a platform, each with what is left of its limit. Insert > New bio adds another for the same account, and From is the day it is used from. That day is in the Calendar, and on the page of whoever posts. The Inspector lists the posts you marked Pinned there.',
          phone: { note: 'The bios of your accounts, one to a platform, each with what is left of its limit. Insert, then New bio, adds another for the same account, and From in Properties is the day it is used from. That day is in the Calendar, and on the page of whoever posts. Properties lists the posts you marked Pinned there.' },
        },
        {
          term: 'Replies',
          note: 'What people write under your posts, a section to each, and under it a paragraph to each answer. Notes say who to call for the hard ones. File > Send a page…, then Replies, makes a link for whoever answers: they search by a word and copy. The file replies.html in Hand off does the same with no internet.',
          phone: { note: 'What people write under your posts, a section to each, and under it a paragraph to each answer. Notes in Properties say who to call for the hard ones. More, then Send a page…, then Replies, makes a link for whoever answers: they search by a word and copy. The file replies.html in Hand off does the same with no internet.' },
        },
        {
          term: 'Creator page',
          note: 'One page for somebody who posts for you on their own account: the message, the facts, what not to say, how the advertisement is disclosed, and their code. In a post’s facts, Creator says whose account it goes out on, and the Inspector of the creator’s page lists those posts. File > Send a page…, then Creator page, makes a link with that page and those posts and nothing else. The creator answers on each post as a client does. A post on a creator’s account is not on the page of whoever posts for you.',
          phone: { note: 'One page for somebody who posts for you on their own account: the message, the facts, what not to say, how the advertisement is disclosed, and their code. In a post’s Properties, Creator says whose account it goes out on, and the Properties of the creator’s page list those posts. More, then Send a page…, then Creator page, makes a link with that page and those posts and nothing else. The creator answers on each post as a client does. A post on a creator’s account is not on the page of whoever posts for you.' },
        },
        {
          term: 'Week and time zone',
          note: 'With no post selected, the Inspector has the day the week starts on, and the time zone the days are in.',
          phone: { note: 'More has the day the week starts on.' },
        },
        {
          term: 'To approve',
          note: 'File > Send a page…, then To approve, makes a link for a client, who needs no account. It has the posts you tick, in the order they go out, with Approve and Request a change under each. A yes sets the post to Approved, with the name and the time in the Inspector. A change is a comment on the post. If you change the words or the picture of an approved post it is In review again. Press Update beside the link, and the client has the new post first, at the same address.',
          phone: { note: 'In the Calendar, More, then Send a page…, makes a link for a client, who needs no account. It has the posts you tick, in the order they go out, with Approve and Request a change under each. A yes sets the post to Approved, with the name and the time in its Properties. A change is a comment on the post. If you change the words or the picture of an approved post it is In review again. Tap Update beside the link, and the client has the new post first, at the same address.' },
        },
        {
          term: 'To post from',
          note: 'File > Send a page…, then To post from, makes a link for the person who posts. It has the posts with a day, on the accounts you tick, a Copy for each text, and the picture to save at its own size. Published pressed there comes back to the Calendar. After you change a post, press Update beside the link, and the same address has what you changed.',
          phone: { note: 'In the Calendar, More, then Send a page…, makes a link for the person who posts. It has the posts with a day, on the accounts you tick, a Copy for each text, and the picture to save at its own size. Published pressed there comes back to the Calendar. After you change a post, tap Update beside the link, and the same address has what you changed.' },
        },
        {
          term: 'Posts to publish',
          note: 'Hand off puts the same page in the folder as posts-to-publish.html. It works with no internet, and Published pressed in it stays on that phone.',
        },
        {
          term: 'calendar.csv',
          note: 'Hand off puts every post in one spreadsheet, with its day, its stage and its words.',
        },
      ],
    },
  ],
}

/** What a campaign sends besides its posts (ADR 0259 point 11). */
export const SENT_HELP: HelpPage = {
  id: 'campaign-sends',
  title: 'A campaign’s emails, messages and ads',
  summary: 'The message by phone and its count, an email in its inbox, an ad’s preview and the words on its picture, and the room a string has.',
  section: 'The pipeline',
  keywords: ['campaign', 'sms', 'phone message', 'characters', 'email', 'newsletter', 'inbox', 'subject', 'name', 'merge field', 'missing', 'from', 'sequence', 'ad', 'picture', 'version', 'compare', 'string', 'room', 'limit', 'button', 'landing page', 'seo', 'search', 'google', 'meta description', 'title', 'link', 'share', 'og', 'alt text'],
  blocks: [
    {
      kind: 'facts',
      items: [
        {
          term: 'Phone message',
          note: 'The line under the words has how many characters are used, of how many, and how many messages they go out as. Letters of an English message have 160, and any Arabic letter, curly quote or long dash makes it 70. The words of a second message are marked. The phone beside the page shows them.',
          phone: { note: 'The line under the words has how many characters are used, of how many, and how many messages they go out as. Letters of an English message have 160, and any Arabic letter, curly quote or long dash makes it 70. The words of a second message are marked. More, then View options, then Preview, shows the phone.' },
        },
        {
          term: 'Use plain letters',
          note: 'In the Inspector, when a curly quote or a long dash made an English message a 70 one. It puts the plain sign in its place.',
          phone: { note: 'In Properties, when a curly quote or a long dash made an English message a 70 one. It puts the plain sign in its place.' },
        },
        {
          term: 'Inbox',
          note: 'View > Preview on an email shows its row on a phone and on a computer: who it is from, the subject, and what comes after it.',
          phone: { note: 'In an email, tap More, then View options, then Preview, to see its row on a phone and on a computer: who it is from, the subject, and what comes after it.' },
        },
        {
          term: 'Fields',
          note: 'Type a field in curly brackets, such as {name}. In the Inspector, Example is what stands for it in the inbox and on the phone, and If missing is what a reader with no name gets. They are the same in every email of the campaign.',
          phone: { note: 'Type a field in curly brackets, such as {name}. In Properties, Example is what stands for it in the inbox and on the phone, and If missing is what a reader with no name gets. They are the same in every email of the campaign.' },
        },
        {
          term: 'Day, Hour and Goes to',
          note: 'In the Inspector of an email or a phone message. Sequence shows them for each email that has them, and the days between for one that has none.',
          phone: { note: 'In Properties of an email or a phone message. Sequence shows them for each email that has them, and the days between for one that has none.' },
        },
        {
          term: 'Preview of an ad',
          note: 'A search ad is drawn with its first three headlines and first two descriptions, and a Meta ad with the first of each part, cut after three lines. Google, Microsoft and Meta choose which ones a reader sees, and may shorten them. The grey bars stand for your name and your domain.',
        },
        {
          term: 'On the picture',
          note: 'The part of a Meta ad for the words that go on its picture. Preview draws them there, and the Inspector counts them.',
          phone: { note: 'The part of a Meta ad for the words that go on its picture. Preview draws them there, and Properties counts them.' },
        },
        {
          term: 'A page in a search',
          note: 'On a landing page, a web page or a sales page, Insert > Part of the page has the title and the description for a search, those of a link that is shared, and Alt text for a picture. View > Preview draws the result and the link. A search may show a title of its own instead of yours. Where a link has no words of its own, it has the search’s.',
          phone: { note: 'On a landing page, a web page or a sales page, tap Insert, then Part of the page, for the title and the description for a search, those of a link that is shared, and Alt text for a picture. More, then Preview, draws the result and the link. A search may show a title of its own instead of yours. Where a link has no words of its own, it has the search’s.' },
        },
        {
          term: 'Compare with another page',
          note: 'In View. The next page of the same kind stands beside the open one, with the words marked that the open one does not have. Press its title for another page.',
          phone: { note: 'In the page’s More, under View options. The next page of the same kind opens over the open one, with the words marked that the open one does not have.' },
        },
        {
          term: 'Room',
          note: 'In the Inspector of a string, how many characters it may have. The words of every language are held against it, on the page, under Translations and in the strings file of Hand off.',
          phone: { note: 'In Properties of a string, how many characters it may have. The words of every language are held against it, on the page, under Translations and in the strings file of Hand off.' },
        },
      ],
    },
  ],
}

/** An ad sheet, out and back (ADR 0259 point 9). */
export const ADS_HELP: HelpPage = {
  id: 'ads',
  title: 'Ads',
  summary: 'Every ad with its words, what was refused, and what each one cost and sold.',
  section: 'The pipeline',
  keywords: ['campaign', 'ad', 'ads', 'sheet', 'csv', 'refused', 'disapproved', 'rejected', 'reason', 'cost', 'spend', 'sales', 'result', 'google', 'meta', 'name', 'import'],
  blocks: [
    {
      kind: 'para',
      text: 'Ads is in the project tree. Click an ad to read what is known of it in the Inspector.',
      phone: 'Ads is on the project’s screen. Tap an ad to open it.',
    },
    {
      kind: 'facts',
      items: [
        { term: 'ads.csv', note: 'Hand off makes it: a row for each ad, with its name, each text and its length, and the address it leads to. An ad gets its name, such as B-2-AR, the first time it goes out, and keeps it.' },
        {
          term: 'Bring in a sheet',
          note: 'Drop the sheet that came back on the project, or press Bring in a sheet… in Ads. The rows find their ads by name. You see what would change and what was not found, and nothing is taken until you press Keep changes. The words of an ad stay as you wrote them.',
          phone: { note: 'In Ads, tap Bring in a sheet and choose the file. The rows find their ads by name. You see what would change and what was not found, and nothing is taken until you tap Keep. The words of an ad stay as you wrote them.' },
        },
        { term: 'Columns', note: 'Which columns of the sheet the status and the reason are read from, and which others are kept. Choose others if they are wrong.' },
        { term: 'Refused', note: 'Refused ads are first in the list, each with its reason. You can type a reason by hand. After you write the ad again, Refused words still shows what was refused. Accepted takes the ad off the top.' },
        { term: 'What an ad cost and sold', note: 'Each figure stands under its column’s name, as the sheet has it. Type one by hand in the row under the last.' },
      ],
    },
  ],
}
