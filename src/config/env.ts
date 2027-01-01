import Config from 'react-native-config';

const parseBool = (value: string | undefined, fallback: boolean): boolean => {
  if (value === undefined || value === null || value === '') {
    return fallback;
  }
  return value.toLowerCase() !== 'false' && value !== '0';
};

export const ENV = {
  API_BASE_URL: (Config?.API_BASE_URL || 'https://api-qa.techguild.in').replace(/\/+$/, ''),
  RAZORPAY_KEY_ID: Config?.RAZORPAY_KEY_ID || '',
  ENABLE_RAZORPAY_API: parseBool(Config?.ENABLE_RAZORPAY_API, true),
  ENABLE_NOTIFICATIONS_API: parseBool(Config?.ENABLE_NOTIFICATIONS_API, true),
  OAUTH_REDIRECT_SCHEME: Config?.OAUTH_REDIRECT_SCHEME || 'techguild',
  APP_LINK_DOMAIN: Config?.APP_LINK_DOMAIN || 'techguild.in',
  API_TIMEOUT_MS: 30000,
} as const;

export default ENV;
