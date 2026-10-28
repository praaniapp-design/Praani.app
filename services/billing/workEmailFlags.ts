/**
 * Work-email OTP / verify-link step. Off for now (verification mails land in spam);
 * a signed declaration is used instead. Set EXPO_PUBLIC_WORK_EMAIL_VERIFY=true to bring it back.
 */
export const workEmailVerifyEnabled = process.env.EXPO_PUBLIC_WORK_EMAIL_VERIFY === 'true'

export {
  WORK_EMAIL_DECLARATION_TEXT,
  WORK_EMAIL_DECLARATION_VERSION,
} from '../../supabase/functions/_shared/workEmailDeclaration'
