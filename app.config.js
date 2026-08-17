const path = require('path')
try {
  require('dotenv').config({ path: path.join(__dirname, '.env') })
} catch {
  /* dotenv optional at config time */
}

const appJson = require('./app.json')

const meditoContentBaseUrl = process.env.MEDITO_CONTENT_BASE_URL || 'https://v2.api.medito.dev/'
const meditoAuthUrl = process.env.MEDITO_AUTH_URL || 'https://auth.medito.dev/'
const meditoAppKey = process.env.MEDITO_APP_KEY || 'Librarian1-Footer9-Untangled5-Supremacy2'

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || ''
const supabaseAnonKey =
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  ''
const stripePublishableKey = process.env.EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY || ''
const stripePriceId = process.env.EXPO_PUBLIC_STRIPE_PRICE_ID || ''
const stripeAnnualPriceId = process.env.EXPO_PUBLIC_STRIPE_ANNUAL_PRICE_ID || ''
const billingSiteUrl =
  process.env.EXPO_PUBLIC_SITE_URL ||
  process.env.EXPO_PUBLIC_BILLING_SITE_URL ||
  'https://praani.app'
const freeMeditoTrackIds = process.env.FREE_MEDITO_TRACK_IDS || ''
const freeEssentialsTrackIds = process.env.FREE_ESSENTIALS_TRACK_IDS || ''
const freeYogaCourseIds = process.env.FREE_YOGA_COURSE_IDS || ''
const freeBreathingTechniqueIds = process.env.FREE_BREATHING_TECHNIQUE_IDS || ''
const listenCdnUrl = process.env.EXPO_PUBLIC_LISTEN_CDN_URL || ''
const amplitudeApiKey = process.env.EXPO_PUBLIC_AMPLITUDE_KEY || ''
/** Set to true to unlock everything and hide checkout until Razorpay membership is live */
const billingDisabled = process.env.EXPO_PUBLIC_BILLING_DISABLED || 'false'
/** Web Push VAPID public key (private key only on Edge Functions) */
const vapidPublicKey = process.env.EXPO_PUBLIC_VAPID_PUBLIC_KEY || ''
const razorpayKeyId = process.env.EXPO_PUBLIC_RAZORPAY_KEY_ID || ''

module.exports = {
  expo: {
    ...appJson.expo,
    extra: {
      meditoContentBaseUrl,
      meditoAuthUrl,
      meditoAppKey,
      supabaseUrl,
      supabaseAnonKey,
      stripePublishableKey,
      stripePriceId,
      stripeAnnualPriceId,
      billingSiteUrl,
      freeMeditoTrackIds,
      freeEssentialsTrackIds,
      freeYogaCourseIds,
      freeBreathingTechniqueIds,
      listenCdnUrl,
      amplitudeApiKey,
      billingDisabled,
      vapidPublicKey,
      razorpayKeyId,
    },
  },
}
