/**
 * A CAMPAIGN'S DOCUMENTS IN ARABIC'S OWN PARTS (DATA, ADR 0243 §2, C9-13): for each Format of
 * `campaignFormats.ts`, the parts an Arabic writer builds the piece from, in their order, then the
 * ones it offers. Every word is from `docs/studio/research/arabic-campaign-document-parts.md`, and
 * is said once, here, so a page and the file made from it cannot disagree (ADR 0219).
 *
 * A file of its own beside the Campaign's records, and fetched with them (ADR 0129).
 */
import type { Format } from '@katib/core'
import { ON_A_PAGE_IN_ARABIC } from './onAPage'

/** Its job, the heading it starts with, and the job's word where the heading is narrower than the
 *  job. */
type ArabicPart = readonly [role: string, title: string, word?: string]

interface ArabicParts {
  starts: readonly ArabicPart[]
  offers?: readonly ArabicPart[]
}

/** A search ad's fields as Google Ads names them in Arabic («العنوان 1», «الوصف 1», «نص مسار
 *  العرض»). Microsoft Advertising has no Arabic interface, so its same three go by these. */
const SEARCH_AD: ArabicParts = {
  starts: [
    ['headline', 'العنوان'],
    ['description', 'الوصف'],
  ],
  offers: [
    ['display-path', 'مسار العرض'],
  ],
}

const PARTS: Readonly<Record<string, ArabicParts>> = {
  /** An Arabic message plan's own levels: the main message, the pillars under it, and the
   *  evidence under each. «عرض البيع الفريد» is what makes a product differ, not what a
   *  campaign says. */
  'format.message': {
    starts: [
      ['proposition', 'الرسالة الرئيسية'],
      ['pillar', 'ركيزة'],
    ],
    offers: [
      ['proof', 'دليل'],
      ['boilerplate', 'نبذة عن الشركة'],
    ],
  },
  'format.google-search-ad': SEARCH_AD,
  'format.microsoft-search-ad': SEARCH_AD,
  /** The fields as Meta's ads guide names them in Arabic. */
  'format.meta-ad': {
    starts: [
      ['primary-text', 'النص الأساسي'],
      ['on-picture', 'النص على الصورة'],
      ['headline', 'العنوان'],
    ],
    offers: [
      ['description', 'الوصف'],
      ['call-to-action', 'الدعوة لاتخاذ إجراء'],
    ],
  },
  /** «الشعار» alone is also the drawn logo, so the tagline is «الشعار اللفظي». */
  'format.naming': {
    starts: [
      ['name', 'الاسم'],
      ['tagline', 'الشعار اللفظي'],
    ],
  },
  /** One line to choose, and the three other short texts a writer may be asked for. */
  'format.lines': {
    starts: [
      ['line', 'العبارة'],
    ],
    offers: [
      ['caption', 'الكابشن'],
      ['positioning', 'تموضع العلامة التجارية'],
      ['bio', 'النبذة التعريفية'],
    ],
  },
  /** An Arabic landing page's own order: the first screen, then the benefits, what customers
   *  said, the common questions, which is where a doubt is answered, and the call again at the
   *  end. The questions and the last call are parts it starts with; the problem is one some
   *  writers add. */
  'format.landing-page': {
    starts: [
      ['headline', 'العنوان الرئيسي'],
      ['subhead', 'العنوان الفرعي'],
      ['cta', 'الدعوة لاتخاذ إجراء'],
      ['section', 'الفوائد', 'القسم'],
      ['proof', 'آراء العملاء'],
      ['objection', 'الأسئلة الشائعة'],
      ['closing-cta', 'دعوة ختامية لاتخاذ الإجراء'],
    ],
    offers: [
      ['problem', 'المشكلة'],
      ...ON_A_PAGE_IN_ARABIC,
    ],
  },
  /** The names Arabic sites give the same sections. */
  'format.web-page': {
    starts: [
      ['hero', 'القسم الرئيسي'],
      ['about', 'من نحن'],
      ['feature', 'المميزات'],
    ],
    offers: [
      ['pricing', 'الباقات'],
      ['faq', 'الأسئلة الشائعة'],
      ...ON_A_PAGE_IN_ARABIC,
    ],
  },
  /** The kinds as Arabic interface writers' own style guide names them, one string each. */
  'format.microcopy': {
    starts: [
      ['heading', 'العنوان'],
      ['label', 'تسمية الحقل'],
      ['button', 'الزر'],
      ['hint', 'رسالة المساعدة'],
      ['error', 'رسالة الخطأ'],
      ['empty-state', 'الحالة الفارغة'],
      ['alt-text', 'النص البديل'],
    ],
  },
  /** An Arabic sales page's own order: it opens on the problem, answers it with the solution
   *  and what is inside, and comes to the price only after the proof. The questions are a part
   *  it starts with, and it ends on the button that buys. Where a part's heading is narrower
   *  than its job (the lead that opens on the problem), the job keeps its own word. */
  'format.sales-page': {
    starts: [
      ['headline', 'العنوان الرئيسي'],
      ['lead', 'المشكلة', 'الافتتاحية'],
      ['section', 'الحل', 'القسم'],
      ['section', 'ما بداخله', 'القسم'],
      ['proof', 'آراء العملاء'],
      ['offer', 'السعر', 'العرض'],
      ['objection', 'الأسئلة الشائعة'],
      ['cta', 'زر الشراء', 'الدعوة لاتخاذ إجراء'],
    ],
    offers: [
      ['subhead', 'العنوان الفرعي'],
      ['story', 'القصة'],
      ['benefits', 'الفوائد'],
      ['guarantee', 'الضمان'],
      ['urgency', 'الاستعجال'],
      ['ps', 'الملاحظة الختامية'],
      ...ON_A_PAGE_IN_ARABIC,
    ],
  },
}

/** The Format with Arabic's structure on it. */
export function inArabic(format: Format): Format {
  const { starts, offers = [] } = PARTS[format.id]!
  const parts = [...starts, ...offers]
  return {
    ...format,
    partsInLanguage: true,
    structureTemplate: format.structureTemplate.map((slot) => {
      const [, title, word = title] = parts.find(([role]) => role === slot.role)!
      return { ...slot, labels: { ar: word } }
    }),
    structureIn: {
      ar: parts.map(([role, title, word], at) => ({ role, title, ...(word !== undefined && { word }), ...(at >= starts.length && { seed: false as const }) })),
    },
  }
}
