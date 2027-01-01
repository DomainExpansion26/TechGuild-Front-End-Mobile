export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const URL_REGEX = /^https?:\/\/[^\s/$.?#][^\s]*\.[^\s]{2,}$/i;
export const GST_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
export const PAN_REGEX = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
export const IFSC_REGEX = /^[A-Z]{4}0[A-Z0-9]{6}$/;
export const UPI_REGEX = /^[a-zA-Z0-9._-]{2,256}@[a-zA-Z]{2,64}$/;
export const ACCOUNT_NUMBER_REGEX = /^[0-9]{9,18}$/;
export const PARTY_NAME_REGEX = /^[a-zA-Z0-9\s&'\-.]+$/;
export const PARTY_TAG_REGEX = /^[a-zA-Z0-9_]+$/;
export const PARTY_DESC_ALLOWED_REGEX = /^[a-zA-Z0-9\s.,!?'"\-&():;/+#]+$/;
export const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isValidEmail(email: string): boolean {
  return EMAIL_REGEX.test(email.trim());
}

export function isValidUrl(url: string): boolean {
  if (!url.trim()) {
    return true;
  }
  return URL_REGEX.test(url.trim());
}

export function isValidGst(gst: string): boolean {
  return GST_REGEX.test(gst.trim().toUpperCase());
}

export function isValidPan(pan: string): boolean {
  return PAN_REGEX.test(pan.trim().toUpperCase());
}

export function isValidIfsc(ifsc: string): boolean {
  return IFSC_REGEX.test(ifsc.trim().toUpperCase());
}

export function isValidUpi(upi: string): boolean {
  return UPI_REGEX.test(upi.trim());
}

export function isValidAccountNumber(accountNumber: string): boolean {
  return ACCOUNT_NUMBER_REGEX.test(accountNumber.replace(/\s+/g, ''));
}

export function isUuid(value?: string | null): boolean {
  return typeof value === 'string' && UUID_REGEX.test(value.trim());
}

export function validatePassword(password: string, minLength = 8): string | null {
  if (!password) {
    return 'Password is required.';
  }
  if (password.length < minLength) {
    return `Password must be at least ${minLength} characters.`;
  }
  if (password.length > 72) {
    return 'Password must not exceed 72 characters.';
  }
  return null;
}

export function validatePartyName(name: string): string | null {
  const trimmed = name.trim();
  if (!trimmed) {
    return 'Party name is required.';
  }
  if (trimmed.length > 50) {
    return 'Party name must be 50 characters or fewer.';
  }
  if (!PARTY_NAME_REGEX.test(trimmed)) {
    return 'Party name contains invalid characters.';
  }
  return null;
}

export function validatePartyTag(tag: string): string | null {
  const cleaned = tag.trim().replace(/^@/, '');
  if (!cleaned) {
    return 'Party tag / slug is required.';
  }
  if (cleaned.length > 20) {
    return 'Party tag must be 20 characters or fewer.';
  }
  if (!PARTY_TAG_REGEX.test(cleaned)) {
    return 'Use only letters, numbers, and underscores.';
  }
  return null;
}

export function validatePartyDescription(desc: string): string | null {
  const trimmed = desc.trim();
  if (!trimmed) {
    return 'Description is required.';
  }
  if (trimmed.length > 250) {
    return 'Description must be 250 characters or fewer.';
  }
  if (!PARTY_DESC_ALLOWED_REGEX.test(trimmed) || !/[a-zA-Z0-9]/.test(trimmed)) {
    return 'Description must contain valid text and alphanumeric characters.';
  }
  return null;
}

export function validateCardExpiry(expiry: string): boolean {
  const match = expiry.trim().match(/^(\d{2})\/(\d{2})$/);
  if (!match) {
    return false;
  }
  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  if (month < 1 || month > 12) {
    return false;
  }
  const now = new Date();
  const expiryDate = new Date(year, month, 0, 23, 59, 59);
  return expiryDate >= now;
}

export function detectCardBrand(number: string): string {
  const digits = number.replace(/\D/g, '');
  if (!digits) {
    return 'card';
  }
  if (/^3[47]/.test(digits)) {
    return 'amex';
  }
  if (/^(5[1-5]|2(22[1-9]|2[3-9]\d|[3-6]\d{2}|7[01]\d|720))/.test(digits)) {
    return 'mastercard';
  }
  if (/^(6011|64[4-9]|622(12[6-9]|1[3-9]\d|[2-8]\d{2}|9([01]\d|2[0-5])))/.test(digits)) {
    return 'discover';
  }
  if (/^(60|65|81|82|508)/.test(digits)) {
    return 'rupay';
  }
  if (/^4/.test(digits)) {
    return 'visa';
  }
  return 'card';
}

export function generateIdempotencyKey(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}-${Date.now()}-${rand}`;
}

export function getInitials(name?: string | null): string {
  if (!name || !name.trim()) {
    return 'TG';
  }
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
