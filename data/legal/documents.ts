import { AppConfig } from '../../constants/AppConfig'
import {
  MEMBERSHIP_CORPORATE_RUPEES,
  MEMBERSHIP_FULL_RUPEES,
  MEMBERSHIP_PERIOD_DAYS,
} from '../../constants/MembershipPricing'

export const LEGAL_UPDATED_ON = '5 November 2026'

export const LEGAL_DOC_IDS = ['terms', 'privacy', 'refund', 'shipping', 'health'] as const
export type LegalDocId = (typeof LEGAL_DOC_IDS)[number]

export type LegalSection = {
  heading: string
  paragraphs: string[]
}

export type LegalDocument = {
  id: LegalDocId
  title: string
  summary: string
  sections: LegalSection[]
}

const SUPPORT = AppConfig.supportEmail
const SITE = AppConfig.siteUrl

function isLegalDocId(value: string): value is LegalDocId {
  return (LEGAL_DOC_IDS as readonly string[]).includes(value)
}

export function parseLegalDocId(value: string | undefined): LegalDocId | null {
  if (!value) {
    return null
  }
  const id = value.trim().toLowerCase()
  return isLegalDocId(id) ? id : null
}

export const LEGAL_DOCUMENTS: Record<LegalDocId, LegalDocument> = {
  terms: {
    id: 'terms',
    title: 'Terms of use',
    summary: `Last updated ${LEGAL_UPDATED_ON}. These terms govern your use of Praani at ${SITE}.`,
    sections: [
      {
        heading: 'Who we are',
        paragraphs: [
          `Praani is a digital wellness studio at ${SITE}. By creating an account, paying for membership, or using the app, you agree to these terms, our Privacy policy, and our Refund policy. Questions: ${SUPPORT}.`,
        ],
      },
      {
        heading: 'Eligibility',
        paragraphs: [
          'Praani is for people aged 18 and over. If you are under 18, do not create an account or purchase membership.',
        ],
      },
      {
        heading: 'Wellness, not medical care',
        paragraphs: [
          'Praani offers yoga, breathing, walking, sound, and guided audio for general wellness. It is not medical advice, diagnosis, therapy, or emergency care.',
          'If you are in crisis in India, call Tele-MANAS 14416 or emergency 112. See the Health disclaimer for details.',
        ],
      },
      {
        heading: 'Membership',
        paragraphs: [
          `Standard membership is a one-time payment of ₹${MEMBERSHIP_FULL_RUPEES.toLocaleString(
            'en-IN'
          )} for ${MEMBERSHIP_PERIOD_DAYS} days from purchase. Corporate membership is a one-time payment of ₹${MEMBERSHIP_CORPORATE_RUPEES.toLocaleString(
            'en-IN'
          )} with a verified work email and runs for the Indian financial year, ending on 31 March (Asia/Kolkata).`,
          'Membership does not renew automatically. Prices are in Indian rupees and include applicable taxes. You receive a payment receipt, not a GST tax invoice.',
          'Free sessions remain available without paying. If you choose the corporate employee plan, you confirm the work email you enter is yours and that you are employed by that organisation.',
        ],
      },
      {
        heading: 'Welcome Kit',
        paragraphs: [
          'The Praani Welcome Kit is included with Corporate membership, subject to stock and our Shipping policy, once your membership is active and your work email is confirmed.',
        ],
      },
      {
        heading: 'Your account',
        paragraphs: [
          'Keep access to your sign-in account secure. Clearing data on your device removes local history only and does not cancel membership or delete your account. To close an account, use You → Manage data or email support.',
        ],
      },
      {
        heading: 'Acceptable use',
        paragraphs: [
          'Use Praani for personal wellness. Do not copy, resell, scrape, or reverse-engineer the library, or attempt to bypass membership checks. We may suspend accounts that misuse the service.',
        ],
      },
      {
        heading: 'Availability and liability',
        paragraphs: [
          'We may update or remove sessions and schedule maintenance. You practise at your own risk—stop any session that causes pain, dizziness, or distress.',
          'To the extent permitted by Indian law, Praani is not liable for injury, local data loss, or indirect loss. Nothing here limits rights that cannot be limited under Indian consumer law.',
        ],
      },
      {
        heading: 'Changes and law',
        paragraphs: [
          'We may update these terms by changing the date above. Continued use means you accept the updated terms. These terms are governed by the laws of India.',
        ],
      },
    ],
  },
  privacy: {
    id: 'privacy',
    title: 'Privacy policy',
    summary: `Last updated ${LEGAL_UPDATED_ON}. What stays on your device, what we store, and your choices.`,
    sections: [
      {
        heading: 'Overview',
        paragraphs: [
          `This policy applies to ${SITE} and the Praani app. We do not sell your data or show third-party ads. For privacy requests or grievances under the Digital Personal Data Protection Act, 2023, write to ${SUPPORT} with “Privacy grievance” in the subject.`,
        ],
      },
      {
        heading: 'On your device',
        paragraphs: [
          'If you use Praani without signing in, your check-ins, reflections, reminders, and offline resets stay on your device only.',
        ],
      },
      {
        heading: 'When you sign in or join',
        paragraphs: [
          'Account and progress: your name, sign-in email, and optional organisation name. When signed in, your mood check-ins, habits, journeys, and practice totals sync to your Praani account so you can continue across devices.',
          'Corporate plan and shipping: your work email (to verify eligibility) and delivery address (to ship the Welcome Kit).',
          'Payments: Razorpay processes your payment. We store order and payment references, plan, and membership dates. We never see or store card numbers.',
          'App operation: basic device or browser details needed to run the app, deliver optional reminders, and log crash errors. We do not use advertising trackers.',
        ],
      },
      {
        heading: 'Who we share with',
        paragraphs: [
          'Only the infrastructure providers needed to run Praani (hosting, authentication, Razorpay for payments, email delivery, and couriers for Welcome Kit shipping), or as required by Indian law.',
        ],
      },
      {
        heading: 'Retention and your choices',
        paragraphs: [
          'We keep account data while your account is active, and payment records as required by tax and accounting law. You can clear device data or delete your account from You → Manage data, or by emailing support.',
          'Praani is not intended for anyone under 18.',
        ],
      },
    ],
  },
  refund: {
    id: 'refund',
    title: 'Refund and cancellation',
    summary: `Last updated ${LEGAL_UPDATED_ON}. Public membership is 12 months from payment. Corporate membership runs to 31 March. Neither auto-renews.`,
    sections: [
      {
        heading: 'No automatic renewal',
        paragraphs: [
          'Both plans are one-time payments. We do not store cards or auto-renew. When your term ends, paid sessions lock until you choose to buy again.',
        ],
      },
      {
        heading: 'When we refund membership',
        paragraphs: [
          'Write to support within 7 days of payment if you have not used a paid session and want a refund. We will also refund duplicate charges or cases where access could not be provided.',
          'After 7 days, or once paid sessions have been used, membership fees are not refundable for change of mind or unused days.',
        ],
      },
      {
        heading: 'Welcome Kit',
        paragraphs: [
          'If a Welcome Kit arrives damaged or faulty, email support within 7 days of delivery with photos. We will replace it, subject to stock. Welcome Kits are not returnable for change of mind once dispatched, except where required by Indian consumer law.',
        ],
      },
      {
        heading: 'How to request a refund',
        paragraphs: [
          `Email ${SUPPORT} with your account email and payment reference. Approved refunds return through Razorpay to your original payment method.`,
        ],
      },
    ],
  },
  shipping: {
    id: 'shipping',
    title: 'Shipping policy',
    summary: `Last updated ${LEGAL_UPDATED_ON}. The Welcome Kit ships within India after Corporate membership and work email confirmation.`,
    sections: [
      {
        heading: 'Eligibility and cost',
        paragraphs: [
          'The Praani Welcome Kit is included with Corporate membership at no extra charge, subject to stock. You can submit a delivery address in India once your membership is active and your work email is confirmed.',
        ],
      },
      {
        heading: 'Dispatch and delivery',
        paragraphs: [
          'We ship within India only. Orders usually dispatch within 10 business days of confirmation, with delivery times varying by pin code. Updates are sent to your work email.',
          'Please ensure your delivery address and contact number are accurate; we are not responsible for delays or loss from an incomplete address or refused delivery.',
        ],
      },
      {
        heading: 'Damaged or missing parcels',
        paragraphs: [
          `Email ${SUPPORT} within 7 days of delivery (or expected delivery) with your account email and photos if damaged.`,
        ],
      },
    ],
  },
  health: {
    id: 'health',
    title: 'Health disclaimer',
    summary: `Last updated ${LEGAL_UPDATED_ON}. Praani is wellness content, not medical care.`,
    sections: [
      {
        heading: 'Not medical advice',
        paragraphs: [
          'Yoga, breathwork, walking, sound, guided audio, and written reflections in Praani are for general wellness. They are not a medical device, therapy, diagnosis, or treatment.',
          'Consult a clinician before starting exercise or breathwork if you are pregnant, have a heart or lung condition, injury, dizziness, or any condition that makes exertion unwise.',
        ],
      },
      {
        heading: 'Practise safely',
        paragraphs: [
          'Move within a comfortable range and stop immediately if you feel pain, chest discomfort, shortness of breath, faintness, or distress. Never practise breath holds or eyes-closed sessions in water, while driving, or where a fall would be dangerous.',
        ],
      },
      {
        heading: 'In a crisis',
        paragraphs: [
          'Praani cannot respond to emergencies. In India, call 112 for emergencies, Tele-MANAS at 14416 (24×7 mental health support), or AASRA at 9820466726.',
        ],
      },
    ],
  },
}

export function getLegalDocument(id: LegalDocId): LegalDocument {
  return LEGAL_DOCUMENTS[id]
}
