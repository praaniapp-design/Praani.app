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
          `Praani is a digital wellness studio at ${SITE}. By creating an account, paying for membership, or using the app, you agree to these terms, our Privacy policy, and our Refund policy.`,
          `Questions: ${SUPPORT}.`,
        ],
      },
      {
        heading: 'Who may use Praani',
        paragraphs: [
          'Praani is for people aged 18 and over. If you are under 18, do not create an account or pay.',
          'You must use a mobile number you control. If you set a PIN, keep it private.',
        ],
      },
      {
        heading: 'What Praani is — and is not',
        paragraphs: [
          'Praani offers yoga, breathing, walking, sound, guided audio, and written self-help. Sessions are general wellness. They are not medical advice, diagnosis, treatment, or emergency care.',
          'Do not use Praani as a substitute for a doctor, therapist, or emergency services. If you are in crisis in India, call Tele-MANAS 14416 or emergency 112. Read the Health disclaimer for the full notice.',
        ],
      },
      {
        heading: 'Membership',
        paragraphs: [
          `Standard membership is a one-time payment for ${MEMBERSHIP_PERIOD_DAYS} days of access to the paid studio library from the date of purchase. Corporate membership runs for the Indian financial year and ends on 31 March (Asia/Kolkata), not one year from payment. Membership does not renew automatically. There is no subscription that bills you again unless you buy another term.`,
          `Standard membership is ₹${MEMBERSHIP_FULL_RUPEES.toLocaleString(
            'en-IN'
          )}. Corporate membership is ₹${MEMBERSHIP_CORPORATE_RUPEES.toLocaleString(
            'en-IN'
          )} when you register with a work email (the corporate employee plan). Prices are in Indian rupees and include all applicable taxes. You receive a payment receipt, not a GST tax invoice.`,
          'Price at checkout is taken from your account. Choosing a plan on a lock screen does not change what you are charged.',
          'Browse and a free tier stay available without paying. Paid sessions unlock after we confirm payment.',
          'If you choose the corporate employee plan, by agreeing to these terms you confirm that the work email you enter is yours and that you are an employee of that organisation. We use that email only to check the plan and to send the earbuds.',
        ],
      },
      {
        heading: 'Welcome Kit',
        paragraphs: [
          'The Praani Welcome Kit is included with Corporate membership, subject to stock and the Shipping policy. A claim is accepted only after membership is active and your work email is confirmed.',
          'The Welcome Kit is a physical product shipped in India. Digital membership is separate: unused days are not a reason to keep or refuse the Welcome Kit.',
        ],
      },
      {
        heading: 'Your account',
        paragraphs: [
          'Your account is tied to your registered mobile number. You may set a PIN when you sign up, or later while using the app. Once a PIN is set, do not share it. If you forget it, reset it in the app with your date of birth, or email support.',
          'Clearing data in Profile removes practice history from that device only. It does not cancel membership or delete your account. To close an account, email support.',
        ],
      },
      {
        heading: 'Acceptable use',
        paragraphs: [
          'Use Praani for personal wellness. Do not copy, sell, or scrape the library; do not reverse-engineer the service; do not attempt to unlock paid content without a valid membership; do not harass others or misuse support.',
          'We may suspend an account that breaks these terms, including obvious payment abuse.',
        ],
      },
      {
        heading: 'Availability',
        paragraphs: [
          'We aim to keep Praani available, including as a web app you can install. We may change, pause, or remove sessions, and we may need downtime for maintenance.',
          'Internet, device, and browser support are your responsibility. Some features need a modern browser and sound.',
        ],
      },
      {
        heading: 'Liability',
        paragraphs: [
          'You practise at your own risk. Stop any session that causes pain, dizziness, or distress. To the fullest extent allowed by Indian law, Praani is not liable for injury, loss of data on your device, or indirect loss arising from use of the studio.',
          'Nothing in these terms limits liability that cannot be limited under Indian consumer law, including for proven deficiency of service.',
        ],
      },
      {
        heading: 'Changes',
        paragraphs: [
          'We may update these terms. The date at the top will change. Continued use after an update means you accept the new terms. Material changes to price or refunds will also be shown at checkout.',
        ],
      },
      {
        heading: 'Law',
        paragraphs: [
          'These terms are governed by the laws of India. Courts in India have jurisdiction, without limiting your rights under the Consumer Protection Act, 2019.',
        ],
      },
    ],
  },
  privacy: {
    id: 'privacy',
    title: 'Privacy policy',
    summary: `Last updated ${LEGAL_UPDATED_ON}. What stays on your phone, what we store, and who can see it.`,
    sections: [
      {
        heading: 'Who this covers',
        paragraphs: [
          `This policy applies to ${SITE} and the Praani app. The operator of the service is Praani. Write to ${SUPPORT} for privacy requests, including those under the Digital Personal Data Protection Act, 2023.`,
        ],
      },
      {
        heading: 'What stays on your phone',
        paragraphs: [
          'Your answers to check-ins and questions stay on your phone. We do not upload them.',
          'Your practice, mood and answers stay with you. We do not sell your data or show third-party ads.',
        ],
      },
      {
        heading: 'What we store when you sign in',
        paragraphs: [
          'Account: mobile number, name, and optional company name. If you use the corporate employee plan or claim a Welcome Kit, we also keep your work email. By agreeing to the Terms and this Privacy policy at checkout, you confirm that work email is yours and that you are an employee of that organisation. If you set a PIN, we store a one-way hash of it (never the PIN itself) and your date of birth so you can reset it.',
          'Progress: when you are signed in, your mood check-ins, habits, journeys, yoga and guided-session history, and practice totals back up to your own Praani account so you can continue on another device.',
          'Payments: Razorpay processes the card or UPI payment. We store order and payment identifiers, plan, amount, and membership end date. We do not store your card number.',
          'Shipping: if you claim a Welcome Kit, we collect the delivery address and related details you submit.',
          'App operation: basic device and browser information needed to run the web app and, if you opt in, push notifications. Praani does not use advertising trackers and does not sell your data.',
        ],
      },
      {
        heading: 'Who can see it',
        paragraphs: [
          'Someone at Praani who has access to our database can technically see a signed-in member’s mood and practice totals. We use that access only to run, secure and support the service.',
          'Our providers see only what they need to do their job: Razorpay for payment, email delivery for confirmation and shipping mail, and the hosting and database services that run praani.app.',
          'We may disclose information if Indian law requires it.',
        ],
      },
      {
        heading: 'Why we use it',
        paragraphs: [
          'To create and secure your account, take payment, unlock membership, confirm your work email, ship the Welcome Kit, issue a receipt, give support, prevent abuse, and improve Praani.',
          'We do not use your data to show third-party ads.',
        ],
      },
      {
        heading: 'Helplines',
        paragraphs: [
          'Helpline numbers in the app are for information only. Praani does not operate them and cannot respond in a crisis. If you are in danger or distress, call a local emergency number or a helpline right away.',
        ],
      },
      {
        heading: 'How long we keep it',
        paragraphs: [
          'Account and payment records are kept while membership may need to be verified, refunded, or audited, and then as long as tax or bookkeeping rules require.',
          'To correct or delete personal data we hold in the cloud, email support. We will tell you if the law requires us to keep a record, such as a payment.',
        ],
      },
      {
        heading: 'Your choices',
        paragraphs: [
          'You may access, correct, or request deletion of your personal data by emailing support. You may withdraw consent for optional items such as work email or push notifications.',
          'You can clear what is saved on your phone in Profile → Manage data. That does not delete your cloud account.',
        ],
      },
      {
        heading: 'Security',
        paragraphs: [
          'If you set a PIN, it is stored as a hash. Payments go through Razorpay. No method is perfect, so keep your PIN and email access to yourself.',
        ],
      },
      {
        heading: 'Children',
        paragraphs: [
          'Praani is not for children under 18. We do not knowingly keep accounts for them. If you believe we have, email support and we will delete the account.',
        ],
      },
      {
        heading: 'Grievance',
        paragraphs: [
          `Email ${SUPPORT} with the subject “Privacy grievance”. We aim to acknowledge within 72 hours and resolve as soon as practicable.`,
        ],
      },
    ],
  },
  refund: {
    id: 'refund',
    title: 'Refund and cancellation',
    summary: `Last updated ${LEGAL_UPDATED_ON}. Public membership is 12 months from payment. Corporate membership runs to 31 March. It does not auto-renew.`,
    sections: [
      {
        heading: 'No automatic renewal',
        paragraphs: [
          'Public membership is a single payment for 12 months from the date of payment. Corporate membership is a single payment for the Indian financial year and ends on 31 March. We do not place you on a recurring plan. When that period ends, paid sessions lock until you buy again. Nothing is charged unless you start a new checkout.',
        ],
      },
      {
        heading: 'Cancelling access',
        paragraphs: [
          'You can stop using Praani at any time. That does not by itself create a refund. Clearing data on a device does not cancel membership.',
        ],
      },
      {
        heading: 'When we refund membership',
        paragraphs: [
          'Write to support within 7 days of payment if you have not used a paid session and want to cancel. We will refund the membership fee to the original payment method.',
          'We will also refund, or complete access, if: money was taken more than once for the same membership period; money was taken and membership did not unlock after you contacted us; or we cannot provide the digital service.',
          'After 7 days, or after you have used paid sessions, the membership fee is not refunded for change of mind or unused days. That is because the library is digital content you can open immediately.',
        ],
      },
      {
        heading: 'Welcome Kit',
        paragraphs: [
          'A Welcome Kit is claimed after Corporate membership and a confirmed work email. If a parcel arrives damaged or does not work, email support within 7 days of delivery with photos. We will replace it or refund the shipping claim — we will say which, based on stock.',
          'We do not refund membership because you no longer want the Welcome Kit, and we do not take a Welcome Kit back for change of mind after it has been dispatched, except where Indian consumer law requires it.',
        ],
      },
      {
        heading: 'How to ask',
        paragraphs: [
          `Email ${SUPPORT} with your registered mobile number and, if you have it, the receipt number. Refunds that we approve return through Razorpay to the original method. Timing after approval depends on your payment provider, usually a few working days.`,
        ],
      },
    ],
  },
  shipping: {
    id: 'shipping',
    title: 'Shipping policy',
    summary: `Last updated ${LEGAL_UPDATED_ON}. The Welcome Kit ships in India to Corporate members after membership and a confirmed work email.`,
    sections: [
      {
        heading: 'What we ship',
        paragraphs: [
          'The Praani Welcome Kit is a physical accessory included with Corporate membership, subject to stock. We do not ship the digital studio — that unlocks in the app after payment.',
        ],
      },
      {
        heading: 'When a claim is accepted',
        paragraphs: [
          'You must have an active Corporate membership. You must confirm the work email in the app. We then accept a delivery address in India.',
          'A claim is not a second payment. There is no checkout charge for the Welcome Kit when it is included with Corporate membership.',
        ],
      },
      {
        heading: 'Where and when',
        paragraphs: [
          'We ship inside India to the address you give. We do not currently ship outside India.',
          'After a claim is accepted we usually dispatch within 10 business days, then hand the parcel to a courier. Transit time varies by pin code. We email your work address when the claim is received and when it ships, if a tracking id is available.',
        ],
      },
      {
        heading: 'Your address',
        paragraphs: [
          'You are responsible for a complete, reachable address and phone number. We are not responsible for delay or loss caused by an incomplete or incorrect address, or a refused delivery.',
        ],
      },
      {
        heading: 'Damage or non-delivery',
        paragraphs: [
          `Email ${SUPPORT} within 7 days of the delivery date (or the expected date if nothing arrives). Include your mobile number and photos if the parcel is damaged. See the Refund policy for replacement.`,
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
          'Yoga, breathwork, walking, sound, guided audio, Mind Guide, and any written prompts in Praani are for general wellness and education. They are not a medical device, not psychotherapy, and not a diagnosis or treatment of any condition.',
          'Consult a qualified clinician before starting exercise or breathwork if you are pregnant, have heart or lung disease, injury, dizziness, panic, or any condition that makes exertion or breath-holding unwise.',
        ],
      },
      {
        heading: 'Practise safely',
        paragraphs: [
          'Move within a comfortable range. Stop if you feel pain, chest discomfort, severe shortness of breath, faintness, or emotional overwhelm.',
          'Do not practise breath holds, heat, or inversion-style work in water, while driving, or where a fall would be dangerous.',
        ],
      },
      {
        heading: 'If you are in crisis',
        paragraphs: [
          'Praani cannot respond to emergencies. If you may harm yourself or someone else, or if this is a medical emergency, call 112 in India now, or go to the nearest emergency department.',
          'For 24×7 mental health support in India: Tele-MANAS 14416. You can also contact AASRA at 9820466726. These services are independent of Praani.',
        ],
      },
      {
        heading: 'Mind Guide',
        paragraphs: [
          'Mind Guide is a set of prewritten questions and next steps. It is not counselling and it does not replace a licensed professional.',
        ],
      },
      {
        heading: 'Questions',
        paragraphs: [
          `This notice is part of using Praani. For a written copy or a question, email ${SUPPORT}.`,
        ],
      },
    ],
  },
}

export function getLegalDocument(id: LegalDocId): LegalDocument {
  return LEGAL_DOCUMENTS[id]
}
