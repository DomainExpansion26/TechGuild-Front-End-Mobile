import {
  isValidEmail,
  isValidGst,
  isValidPan,
  isValidIfsc,
  isValidUpi,
  isValidAccountNumber,
  validatePassword,
  validatePartyName,
  validatePartyTag,
  validatePartyDescription,
  validateCardExpiry,
  detectCardBrand,
  extractApiErrorMessage,
  rupeesToPaise,
  paiseToRupees,
  extractQuestBudget,
  buildReceiptText,
} from '../src/utils';
import { getRankForPoints, getRankProgress } from '../src/constants/ranks';

describe('Validators, Formatters & Ranks', () => {
  test('validates emails, GST, PAN, IFSC, UPI, account numbers, and passwords', () => {
    expect(isValidEmail('dev@techguild.in')).toBe(true);
    expect(isValidEmail('invalid-email')).toBe(false);
    expect(isValidGst('29AABCU9603R1ZM')).toBe(true);
    expect(isValidGst('BADGST')).toBe(false);
    expect(isValidPan('ABCDE1234F')).toBe(true);
    expect(isValidPan('12345')).toBe(false);
    expect(isValidIfsc('HDFC0001234')).toBe(true);
    expect(isValidIfsc('HDFC1234')).toBe(false);
    expect(isValidUpi('arjun@okhdfc')).toBe(true);
    expect(isValidUpi('not-upi')).toBe(false);
    expect(isValidAccountNumber('123456789012')).toBe(true);
    expect(isValidAccountNumber('1234')).toBe(false);
    expect(validatePassword('short')).not.toBeNull();
    expect(validatePassword('StrongPass123')).toBeNull();
  });

  test('validates party fields and card metadata', () => {
    expect(validatePartyName('PixelCraft Guild')).toBeNull();
    expect(validatePartyName('')).not.toBeNull();
    expect(validatePartyTag('@pixel_craft')).toBeNull();
    expect(validatePartyTag('bad tag!')).not.toBeNull();
    expect(validatePartyDescription('Building great React Native apps!')).toBeNull();
    expect(validatePartyDescription('!!!')).not.toBeNull();
    expect(validateCardExpiry('12/35')).toBe(true);
    expect(validateCardExpiry('01/20')).toBe(false);
    expect(detectCardBrand('4111111111111111')).toBe('visa');
    expect(detectCardBrand('5500000000000004')).toBe('mastercard');
    expect(detectCardBrand('378282246310005')).toBe('amex');
    expect(detectCardBrand('6011111111111117')).toBe('discover');
    expect(detectCardBrand('6074000000000000')).toBe('rupay');
  });

  test('normalizes API errors including HTML pages and FastAPI detail arrays', () => {
    expect(extractApiErrorMessage({ errors: [{ message: 'Invalid field' }] }, 422)).toBe('Invalid field');
    expect(extractApiErrorMessage({ detail: [{ msg: 'Field required' }] }, 422)).toBe('Field required');
    expect(extractApiErrorMessage('<html><body><h1>Bad Gateway</h1></body></html>', 502)).toBe('Bad Gateway');
    expect(extractApiErrorMessage(null, 404)).toContain('not found');
  });

  test('converts INR and paise accurately and extracts quest budget', () => {
    expect(rupeesToPaise(750.5)).toBe(75050);
    expect(paiseToRupees(7500000)).toBe(75000);
    expect(extractQuestBudget({ budget_inr: 50000 })).toContain('50,000');
    expect(extractQuestBudget({ budget_minor: 2500000, currency: 'INR' })).toContain('25,000');
  });

  test('computes rank ladder progression from F to SSS', () => {
    expect(getRankForPoints(0).code).toBe('F');
    expect(getRankForPoints(100).code).toBe('E');
    expect(getRankForPoints(180).code).toBe('E');
    expect(getRankForPoints(20000).code).toBe('SSS');
    const prog = getRankProgress(175);
    expect(prog.current.code).toBe('E');
    expect(prog.next?.code).toBe('D');
    expect(prog.pointsNeeded).toBe(75);
    expect(prog.progress).toBeCloseTo(0.5);
  });

  test('builds readable receipt and seller statement text', () => {
    const text = buildReceiptText({ id: 'TXN-1', grossAmount: 5000, currency: 'INR' }, 'seller');
    expect(text).toContain('TECHGUILD SELLER PAYOUT STATEMENT');
    expect(text).toContain('TXN-1');
  });
});
