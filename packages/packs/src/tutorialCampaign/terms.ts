/** The half-finished style sheet, finished: names spelled one way, and the words this campaign does not use, each
 *  with what it says instead and why. */
import type { TutorialTerms } from './shape'

const name = (id: string, word: string, note: string, aliases?: readonly string[]) => ({ id, word, note, ...(aliases && { aliases }) })

export const TERMS: TutorialTerms = {
  names: [
    name('rawa', 'روا', 'The company. With an alif, never «روى», which is a verb. In English, Rawa.', ['Rawa']),
    name('first-roast', 'التحميصة الأولى', 'The first box. In English, The First Roast, with its capitals.', ['The First Roast']),
    name('box', 'صندوق', 'What comes to the door. One word for it everywhere. In English, a box.'),
    name('machine', 'مكينة', 'The coffee machine. People in Riyadh write it with a yaa. In Amman it is «مكنة», and it stays so where somebody from Amman is quoted.'),
    name('mobile', 'جوال', 'A mobile phone, and the number of one.'),
    name('riyal', 'ريالًا', 'Written out, and in the form the number asks for: 89 ريالًا, 109 ريالات. Digits are 89, not ٨٩, in both languages.', ['ريالات', 'ريال']),
    name('dallah', 'الدلّة', 'Saudi coffee is made in it. Rawa’s is not for it, and we say so first.', ['dallah']),
    name('hala', 'هالة', 'The head roaster. Quoted in Hala’s own dialect, never tidied.', ['Hala']),
    name('dana', 'دانة', 'The creator in Riyadh. Dana’s posts are Dana’s words.', ['Dana']),
  ],
  rules: {
    rules: [
      { avoid: ['ر.س', 'SAR'], instead: 'ريالًا', reason: 'A price is read aloud in the head, and nobody reads «ر.س» aloud.' },
      { avoid: ['موبايل', 'موبايلك'], instead: 'جوال', reason: 'Nobody in Riyadh says the other one.' },
      { avoid: ['علبة', 'بوكس'], instead: 'صندوق', reason: 'One thing, one word: the page, the checkout and the courier’s message have to agree.' },
      { avoid: ['صندوق البداية', 'starter box'], instead: 'التحميصة الأولى', reason: 'The working name. It must not reach the printer.' },
      { avoid: ['زاكية'], instead: 'لذيذة', reason: 'Half of the reviews say it, and it tells Riyadh at once that we are not from here. In a quotation it stays.' },
      { avoid: ['guaranteed', 'always', 'proven', 'risk free', 'مضمون', 'دائما', 'الأفضل'], reason: 'A certainty word needs a proof beside it. The lawyer passed the roast day without «دائمًا».' },
    ],
  },
}
