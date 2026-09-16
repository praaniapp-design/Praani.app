/** Brand, legal, and marketing URLs — single source of truth for production. */
export const AppConfig = {
  appName: 'Praani',
  siteUrl: 'https://praani.app',
  /** WhatsApp / SMS install campaign — dedicated PWA install gateway. */
  installUrl: 'https://praani.app/join',
  supportEmail: 'support@praani.app',
  privacyPolicyUrl: 'https://praani.app/privacy',
  aboutUrl: 'https://praani.app/about',
  termsUrl: 'https://praani.app/terms',
  refundPolicyUrl: 'https://praani.app/refund',
  shippingPolicyUrl: 'https://praani.app/shipping',
  healthDisclaimerUrl: 'https://praani.app/health',
} as const
