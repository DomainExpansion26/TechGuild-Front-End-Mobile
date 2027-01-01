export const APP_CONFIG = {
  AUTH: {
    PASSWORD_MIN_LENGTH: 8,
    PASSWORD_MAX_LENGTH: 72,
    TWO_FA_CODE_LENGTHS: {
      AUTHENTICATOR: 6,
      RECOVERY: 9,
    },
    RESEND_COOLDOWN_SECONDS: 60,
    QR_TTL_MS: 10 * 60 * 1000,
  },
  STORAGE_KEYS: {
    REMEMBERED_EMAIL: 'techguild_remembered_email',
    PENDING_USER: 'techguild_pending_user',
    TWO_FA_CHALLENGE: 'techguild_2fa_challenge',
    USER: 'techguild_user',
    ROLE: 'techguild_role',
    EXPIRES_AT: 'techguild_expires_at',
    PENDING_REDIRECT: 'techguild_post_login_redirect',
    ONBOARDING_SEEN: 'techguild_onboarding_seen',
    INDIVIDUAL_PROFILE_DRAFT: 'techguild_ind_profile_draft',
    CLIENT_PROFILE_DRAFT: 'techguild_client_profile_draft',
    PARTY_DRAFT: 'techguild_party_draft',
    PRIVACY_PREFIX: 'techguild_privacy_settings_',
    NOTIFICATIONS_PREFIX: 'techguild_notifications_',
    NOTIFICATION_SETTINGS_PREFIX: 'techguild_notification_settings_',
    BILLING_PREFIX: 'techguild_billing_settings_',
    VERIFICATION_RECORD_ID: 'techguild_verification_record_id',
  },
  FILE_LIMITS: {
    AVATAR_MAX_BYTES: 5 * 1024 * 1024,
    LOGO_MAX_BYTES: 5 * 1024 * 1024,
    PARTY_LOGO_MAX_BYTES: 2 * 1024 * 1024,
    RESUME_MAX_BYTES: 10 * 1024 * 1024,
    MILESTONE_ATTACHMENT_MAX_BYTES: 2 * 1024 * 1024,
    KYC_ID_MAX_BYTES: 10 * 1024 * 1024,
    KYC_BUSINESS_MAX_BYTES: 5 * 1024 * 1024,
  },
  PAGINATION: {
    QUESTS_LIMIT: 12,
    PARTIES_LIMIT: 10,
    TRANSACTIONS_LIMIT: 20,
  },
} as const;

export const SUPPORT_CONTACT = {
  EMAIL: 'support@techguild.dev',
  PHONE: '18001234567',
} as const;

export const SERVICE_CATEGORIES = [
  'Web Development',
  'Mobile Development',
  'UI/UX Design',
  'Digital Marketing',
  'Content Writing',
  'SEO Optimization',
  'Data & Analytics',
  'Customer Support',
  'Finance & Accounting',
  'Branding',
] as const;

export const SKILL_SUGGESTIONS = [
  'React',
  'React Native',
  'TypeScript',
  'JavaScript',
  'Node.js',
  'Python',
  'Django',
  'FastAPI',
  'Flutter',
  'UI Design',
  'UX Research',
  'Figma',
  'Design System',
  'Prototyping',
  'PostgreSQL',
  'MongoDB',
  'AWS',
  'Docker',
  'DevOps',
  'QA Testing',
] as const;

export const TIMEZONES = [
  { label: 'India (IST — Asia/Kolkata)', value: 'Asia/Kolkata' },
  { label: 'US Eastern (America/New_York)', value: 'America/New_York' },
  { label: 'US Pacific (America/Los_Angeles)', value: 'America/Los_Angeles' },
  { label: 'UK (Europe/London)', value: 'Europe/London' },
  { label: 'Singapore (Asia/Singapore)', value: 'Asia/Singapore' },
  { label: 'Australia (Australia/Sydney)', value: 'Australia/Sydney' },
] as const;

export const INDUSTRIES = [
  'IT',
  'Software',
  'Fintech',
  'Finance',
  'Healthcare',
  'Marketing',
  'Education',
  'Design',
  'E-commerce',
  'Other',
] as const;

export const COUNTRY_DIAL_CODES = [
  { country: 'India', code: 'IN', dialCode: '+91', currency: 'INR' },
  { country: 'United States', code: 'US', dialCode: '+1', currency: 'USD' },
  { country: 'United Kingdom', code: 'GB', dialCode: '+44', currency: 'GBP' },
  { country: 'Canada', code: 'CA', dialCode: '+1', currency: 'CAD' },
  { country: 'Australia', code: 'AU', dialCode: '+61', currency: 'AUD' },
  { country: 'Singapore', code: 'SG', dialCode: '+65', currency: 'SGD' },
  { country: 'United Arab Emirates', code: 'AE', dialCode: '+971', currency: 'AED' },
  { country: 'Germany', code: 'DE', dialCode: '+49', currency: 'EUR' },
  { country: 'France', code: 'FR', dialCode: '+33', currency: 'EUR' },
] as const;

export const EXPERIENCE_LEVELS = [
  { label: 'Beginner / Junior (0–2 yrs)', value: 'junior' },
  { label: 'Intermediate / Mid (2–5 yrs)', value: 'mid' },
  { label: 'Senior (5–8 yrs)', value: 'senior' },
  { label: 'Expert / Lead (8+ yrs)', value: 'expert' },
] as const;

export const AVAILABILITY_OPTIONS = [
  { label: 'Full-time', value: 'full-time' },
  { label: 'Part-time', value: 'part-time' },
  { label: 'Contract', value: 'contract' },
] as const;

export const BUDGET_RANGES = [
  { label: 'Under ₹50,000', value: 'under-1k' },
  { label: '₹50,000 – ₹4,00,000', value: '1k-5k' },
  { label: '₹4,00,000 – ₹8,00,000', value: '5k-10k' },
  { label: '₹8,00,000+', value: '10k-plus' },
] as const;

export const TEAM_SIZES = [
  { label: '1–10 people', value: '1-10' },
  { label: '10–50 people', value: '10-50' },
  { label: '50–200 people', value: '50-200' },
  { label: '200+ people', value: '200+' },
] as const;

export const PROJECT_TYPES = [
  { label: 'Short-term', value: 'short-term' },
  { label: 'Long-term', value: 'long-term' },
  { label: 'Full-time', value: 'full-time' },
] as const;

export const INDIAN_BANKS = [
  'HDFC Bank',
  'ICICI Bank',
  'State Bank of India',
  'Axis Bank',
  'Kotak Mahindra Bank',
  'IndusInd Bank',
  'Yes Bank',
  'Punjab National Bank',
  'Bank of Baroda',
  'Canara Bank',
  'IDFC FIRST Bank',
] as const;

export const PAYMENT_STATES = {
  PAYMENT_CREATED: 'PAYMENT_CREATED',
  PAYMENT_PENDING: 'PAYMENT_PENDING',
  PAYMENT_CAPTURED: 'PAYMENT_CAPTURED',
  PAYMENT_FAILED: 'PAYMENT_FAILED',
  REFUND_PENDING: 'REFUND_PENDING',
  PARTIAL_REFUND: 'PARTIAL_REFUND',
  REFUNDED: 'REFUNDED',
} as const;

export const SETTLEMENT_STATES = {
  SELLER_AMOUNT_ALLOCATED: 'SELLER_AMOUNT_ALLOCATED',
  SELLER_PAYMENT_ON_HOLD: 'SELLER_PAYMENT_ON_HOLD',
  DISPUTE_OPEN: 'DISPUTE_OPEN',
  RELEASE_AUTHORIZED: 'RELEASE_AUTHORIZED',
  SELLER_SETTLED: 'SELLER_SETTLED',
  TRANSFER_FAILED: 'TRANSFER_FAILED',
  REVERSED: 'REVERSED',
} as const;

export const KYC_STATUSES = {
  NOT_STARTED: 'NOT_STARTED',
  PENDING: 'PENDING',
  UNDER_REVIEW: 'UNDER_REVIEW',
  VERIFIED: 'VERIFIED',
  REJECTED: 'REJECTED',
} as const;
